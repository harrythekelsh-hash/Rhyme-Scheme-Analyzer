import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { analyzeTextToWords } from './rhymeEngine';

const SAMPLE_VERSE = `Back in the studio, heavy on the cadence
Every single syllable is measured with patience
Breaking out the matrix, chasing all the greatness
Never gonna fake it when I'm making up the statements`;

function getGroupColor(groupId) {
  if (!groupId) return 'transparent';
  const hue = Math.round((groupId * 137.508) % 360);
  return `hsla(${hue}, 75%, 42%, 0.55)`;
}

export default function App() {
  const [lyrics, setLyrics] = useState(SAMPLE_VERSE);
  const [analyzedWords, setAnalyzedWords] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const result = analyzeTextToWords(lyrics);
      setAnalyzedWords(result);
    }, 250);

    return () => clearTimeout(timer);
  }, [lyrics]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <Text style={styles.header}>Rap Rhyme Analyzer</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Rhyme Scheme Map</Text>
        <ScrollView style={styles.outputScroll}>
          <Text style={styles.highlightedContainer}>
            {analyzedWords.map((item) => (
              <Text
                key={item.id}
                style={[
                  styles.wordText,
                  item.groupId && {
                    backgroundColor: getGroupColor(item.groupId),
                    borderRadius: 4,
                  },
                ]}
              >
                {item.text}
              </Text>
            ))}
          </Text>
        </ScrollView>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Write / Paste Bars</Text>
        <TextInput
          style={styles.input}
          multiline
          value={lyrics}
          onChangeText={setLyrics}
          placeholder="Type your verse here..."
          placeholderTextColor="#666"
          textAlignVertical="top"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: Platform.OS === 'android' ? 32 : 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9E9E9E',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  outputScroll: {
    flex: 1,
  },
  highlightedContainer: {
    fontSize: 17,
    lineHeight: 28,
    color: '#F5F5F5',
  },
  wordText: {
    color: '#FFFFFF',
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: '#FFFFFF',
  },
});
