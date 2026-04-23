import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import type { FAQEntry } from '../../features/account/types';

export function FAQItem({ item }: { item: FAQEntry }) {
  const [open, setOpen] = useState(false);

  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={() => setOpen((prev) => !prev)}>
      <View style={styles.topRow}>
        <Text style={styles.question}>{item.question}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color="#7B8B96" />
      </View>
      {open ? <Text style={styles.answer}>{item.answer}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  question: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.medium,
  },
  answer: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 19,
    color: '#73828D',
    fontFamily: Fonts.regular,
  },
});
