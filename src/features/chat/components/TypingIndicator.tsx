import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function TypingIndicator({ label }: { label: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#EEF3F5',
    borderRadius: 14,
    marginTop: 4,
  },
  text: {
    fontSize: 12,
    color: '#718692',
  },
});
