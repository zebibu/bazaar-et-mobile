import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { Fonts } from '../../src/constants/typography';

const LEGAL_ROWS = [
  { label: 'Terms of use', copy: 'Marketplace rules, buyer obligations, and selling requirements.' },
  { label: 'Privacy policy', copy: 'How Bazaar stores and uses your account and activity data.' },
  { label: 'Cookies and analytics', copy: 'Information about usage tracking and app measurement.' },
  { label: 'Open-source licenses', copy: 'Third-party libraries and attribution details.' },
];

export default function SettingsLegalScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Your legal information" subtitle="Legal and policy documents related to your Bazaar account." />
      <View style={[styles.content, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.card}>
          {LEGAL_ROWS.map((item, index) => (
            <TouchableOpacity key={item.label} activeOpacity={0.88} style={[styles.row, index > 0 && styles.rowBorder]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.label}</Text>
                <Text style={styles.rowCopy}>{item.copy}</Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#8A98A1" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F7F9' },
  content: { paddingHorizontal: 18 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden' },
  row: { minHeight: 74, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#EDF2F4' },
  rowTitle: { fontSize: 15, lineHeight: 20, color: '#22313F', fontFamily: Fonts.bold },
  rowCopy: { marginTop: 4, fontSize: 13, lineHeight: 19, color: '#6F7F89', fontFamily: Fonts.regular },
});
