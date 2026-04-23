import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Fonts } from '../../constants/typography';

export function SecondaryButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <TouchableOpacity activeOpacity={0.92} style={styles.button} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#D8E2E6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: '#FFFFFF',
  },
  label: {
    fontSize: 16,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
});
