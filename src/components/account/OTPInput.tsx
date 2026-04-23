import React, { useMemo } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function OTPInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const digits = useMemo(() => Array.from({ length: 6 }, (_, index) => value[index] ?? ''), [value]);

  return (
    <View style={styles.row}>
      {digits.map((digit, index) => (
        <TextInput
          key={`otp-${index}`}
          value={digit}
          onChangeText={(text) => {
            const next = text.replace(/\D/g, '').slice(-1);
            const buffer = value.padEnd(6, ' ').split('');
            buffer[index] = next || ' ';
            onChange(buffer.join('').replace(/\s+$/g, ''));
          }}
          keyboardType="number-pad"
          maxLength={1}
          style={styles.box}
          textAlign="center"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  box: {
    flex: 1,
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: '#F4F7F8',
    fontSize: 22,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
});
