import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function TextArea({
  label,
  value,
  onChangeText,
  placeholder,
  required,
  maxLength,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}{required ? '*' : ''}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8FA0AB"
        style={styles.input}
        multiline
        textAlignVertical="top"
        maxLength={maxLength}
      />
      {maxLength ? <Text style={styles.counter}>{value.length}/{maxLength}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  label: {
    fontSize: 13,
    color: '#62737E',
    fontFamily: Fonts.medium,
  },
  input: {
    marginTop: 8,
    minHeight: 112,
    fontSize: 16,
    lineHeight: 22,
    color: '#1B2933',
    fontFamily: Fonts.regular,
  },
  counter: {
    alignSelf: 'flex-end',
    fontSize: 12,
    color: '#91A0AA',
    fontFamily: Fonts.regular,
  },
});
