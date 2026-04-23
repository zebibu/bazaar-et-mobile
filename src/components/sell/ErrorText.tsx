import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Fonts } from '../../constants/typography';

export function ErrorText({ text }: { text?: string }) {
  if (!text) return null;
  return <Text style={styles.text}>{text}</Text>;
}

const styles = StyleSheet.create({
  text: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: '#C83939',
    fontFamily: Fonts.medium,
  },
});
