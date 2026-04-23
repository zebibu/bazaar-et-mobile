import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { Fonts } from '../../src/constants/typography';

const OPTIONS = [
  {
    title: 'Personalised recommendations',
    copy: 'Use your Bazaar activity to improve product suggestions and feed relevance.',
    value: true,
  },
  {
    title: 'Recently viewed boost',
    copy: 'Show more items related to products you viewed or saved recently.',
    value: true,
  },
  {
    title: 'Location-based suggestions',
    copy: 'Prioritize listings closer to your city and preferred meeting areas.',
    value: false,
  },
];

export default function SettingsSuggestionsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Smart suggestions" subtitle="Choose how Bazaar tailors recommendations to you." />
      <View style={[styles.content, { paddingBottom: insets.bottom + 18 }]}>
        {OPTIONS.map((item) => (
          <View key={item.title} style={styles.card}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.copy}>{item.copy}</Text>
              </View>
              <Switch value={item.value} onValueChange={() => {}} trackColor={{ true: '#90E8DB', false: '#D7E0E5' }} thumbColor={item.value ? '#10B8A6' : '#FFFFFF'} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F7F9' },
  content: { paddingHorizontal: 18, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 15, lineHeight: 20, color: '#22313F', fontFamily: Fonts.bold },
  copy: { marginTop: 5, fontSize: 13, lineHeight: 19, color: '#6F7F89', fontFamily: Fonts.regular },
});
