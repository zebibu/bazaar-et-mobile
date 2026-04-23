import React from 'react';
import { StyleSheet, Text, TextInput, View, TextInputProps } from 'react-native';
import { Fonts } from '../../constants/typography';
import { FormHelperText } from './FormHelperText';

export function InputField({
  label,
  helperText,
  errorText,
  multiline,
  ...props
}: TextInputProps & {
  label: string;
  helperText?: string;
  errorText?: string;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor="#91A0AA"
        multiline={multiline}
        style={[styles.input, multiline && styles.area, props.style]}
      />
      {errorText ? <FormHelperText text={errorText} tone="error" /> : helperText ? <FormHelperText text={helperText} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 14,
    minWidth: 0,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    color: '#15232D',
    fontFamily: Fonts.medium,
    marginBottom: 8,
  },
  input: {
    width: '100%',
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#F4F7F8',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#15232D',
    fontFamily: Fonts.regular,
  },
  area: {
    minHeight: 120,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
});
