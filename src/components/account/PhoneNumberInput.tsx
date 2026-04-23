import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Fonts } from '../../constants/typography';
import { FormHelperText } from './FormHelperText';

export function PhoneNumberInput({
  value,
  onChangeText,
  helperText,
  errorText,
}: {
  value: string;
  onChangeText: (text: string) => void;
  helperText?: string;
  errorText?: string;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Phone number</Text>
      <View style={styles.row}>
        <View style={styles.countryChip}>
          <Text style={styles.countryLabel}>+251</Text>
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="9 12 345 678"
          placeholderTextColor="#91A0AA"
          keyboardType="phone-pad"
          style={styles.input}
          maxLength={12}
        />
      </View>
      {errorText ? <FormHelperText text={errorText} tone="error" /> : helperText ? <FormHelperText text={helperText} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 14,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    color: '#15232D',
    fontFamily: Fonts.medium,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  countryChip: {
    width: 78,
    minHeight: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7F7F4',
  },
  countryLabel: {
    fontSize: 15,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  input: {
    flex: 1,
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#F4F7F8',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#15232D',
    fontFamily: Fonts.regular,
  },
});
