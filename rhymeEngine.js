import { dictionary } from 'cmu-pronouncing-dictionary';

function getVowels(word) {
  const clean = word.toLowerCase().replace(/[^a-z']/g, '');
  if (!clean) return [];

  const normalized = clean.endsWith("in'") ? clean.slice(0, -1) + 'g' : clean;
  const phones = dictionary[normalized];

  if (phones) {
    return phones
      .split(' ')
      .filter((p) => /[012]$/.test(p))
      .map((v) => v.replace(/[012]$/, ''));
  }

  const fallback = normalized.match(/[aeiouy]+/g);
  return fallback ? fallback.map((v) => v.toUpperCase()) : [];
}

export function analyzeTextToWords(text) {
  const rawTokens = text.split(/(\s+)/);
  const wordNodes = [];
  const syllableStream = [];

  rawTokens.forEach((token, tokenIdx) => {
    const isWhitespace = /^\s+$/.test(token) || token === '';
    const node = {
      id: tokenIdx,
      text: token,
      isWhitespace,
      cleanWord: isWhitespace ? '' : token.toLowerCase().replace(/[^a-z]/g, ''),
      groupId: null,
    };
    wordNodes.push(node);

    if (!isWhitespace) {
      const vowels = getVowels(token);
      vowels.forEach((vowel) => {
        syllableStream.push({
          vowel,
          wordNode: node,
        });
      });
    }
  });

  let nextGroupId = 1;
  const windowSize = 24;

  for (let i = 0; i < syllableStream.length - 1; i++) {
    for (let j = i + 1; j < Math.min(i + windowSize, syllableStream.length - 1); j++) {
      const w1 = syllableStream[i].wordNode;
      const w2 = syllableStream[j].wordNode;

      if (w1.cleanWord === w2.cleanWord) continue;

      if (
        syllableStream[i].vowel === syllableStream[j].vowel &&
        syllableStream[i + 1].vowel === syllableStream[j + 1].vowel
      ) {
        const group =
          w1.groupId ||
          w2.groupId ||
          syllableStream[i + 1].wordNode.groupId ||
          syllableStream[j + 1].wordNode.groupId ||
          nextGroupId++;

        w1.groupId = group;
        syllableStream[i + 1].wordNode.groupId = group;
        w2.groupId = group;
        syllableStream[j + 1].wordNode.groupId = group;
      }
    }
  }

  return wordNodes;
}
