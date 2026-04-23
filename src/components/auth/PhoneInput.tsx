import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppInput } from '../shared/AppInput';
import { Fonts } from '../../constants/typography';

export function PhoneInput({
  label = 'Phone number',
  value,
  onChangeText,
  error,
  hint,
  placeholder = '9XX XXX XXX',
}: {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        <View style={styles.countryCode}>
          <Text style={styles.countryCodeText}>+251</Text>
        </View>
        <View style={styles.inputWrap}>
          <AppInput
            leftIcon="call-outline"
            value={value}
            onChangeText={onChangeText}
            keyboardType="phone-pad"
            placeholder={placeholder}
            error={error}
            hint={hint}
            containerStyle={styles.inputContainer}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    color: '#374151',
    fontFamily: Fonts.medium,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  countryCode: {
    width: 78,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#F8FBFC',
    borderWidth: 1.5,
    borderColor: '#E3EBEF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryCodeText: {
    fontSize: 15,
    color: '#17242E',
    fontFamily: Fonts.medium,
  },
  inputWrap: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 0,
  },
});
