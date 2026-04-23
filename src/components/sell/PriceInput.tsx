import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function PriceInput({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Price*</Text>
      <View style={styles.row}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Enter amount"
          placeholderTextColor="#8FA0AB"
          keyboardType="numeric"
          style={styles.input}
        />
        <Text style={styles.currency}>ETB</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  label: {
    fontSize: 13,
    color: '#62737E',
    fontFamily: Fonts.medium,
  },
  row: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 26,
    lineHeight: 32,
    color: '#1B2933',
    fontFamily: Fonts.bold,
    paddingVertical: 0,
  },
  currency: {
    fontSize: 16,
    color: '#60727E',
    fontFamily: Fonts.medium,
  },
});
