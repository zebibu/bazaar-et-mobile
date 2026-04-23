import React from 'react';
import { KeyboardTypeOptions, StyleSheet, Text, TextInput, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  required,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  required?: boolean;
}) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.label}>{label}{required ? '*' : ''}</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8FA0AB"
          keyboardType={keyboardType}
          style={styles.input}
        />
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
  input: {
    marginTop: 8,
    fontSize: 17,
    color: '#1B2933',
    fontFamily: Fonts.regular,
    paddingVertical: 0,
  },
});
