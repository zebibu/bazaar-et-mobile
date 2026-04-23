import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function OtpCodeInput({
  value,
  onChange,
  length = 6,
  error,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  error?: boolean;
}) {
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.wrap}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.replace(/[^\d]/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        style={styles.hiddenInput}
        autoFocus
      />
      <View style={styles.row}>
        {Array.from({ length }).map((_, index) => {
          const digit = value[index] ?? '';
          return (
            <View key={index} style={[styles.cell, error ? styles.cellError : undefined, digit ? styles.cellFilled : undefined]}>
              <Text style={styles.digit}>{digit}</Text>
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  cell: {
    flex: 1,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D9E2E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    borderColor: '#0E8E84',
  },
  cellError: {
    borderColor: '#C54444',
  },
  digit: {
    fontSize: 24,
    lineHeight: 28,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
});
