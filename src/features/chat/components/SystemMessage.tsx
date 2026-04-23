import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function SystemMessage({ text }: { text: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    backgroundColor: '#EEF3F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginVertical: 8,
  },
  text: {
    fontSize: 12,
    color: '#67808B',
    textAlign: 'center',
  },
});
