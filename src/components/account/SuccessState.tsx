import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function SuccessState({ title, copy }: { title: string; copy: string }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconWrap}>
        <Ionicons name="checkmark-circle" size={44} color="#0E8E84" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.copy}>{copy}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  iconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7F4',
  },
  title: {
    marginTop: 16,
    fontSize: 22,
    lineHeight: 28,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  copy: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#75858F',
    textAlign: 'center',
    fontFamily: Fonts.regular,
  },
});
