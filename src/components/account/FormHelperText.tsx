import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Fonts } from '../../constants/typography';

export function FormHelperText({ text, tone = 'muted' }: { text: string; tone?: 'muted' | 'error' | 'success' }) {
  const color = tone === 'error' ? '#C24A57' : tone === 'success' ? '#0E8E84' : '#7A8A94';
  return <Text style={[styles.text, { color }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  text: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: Fonts.regular,
  },
});
