import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

const SOCIALS = [
  { id: 'google', label: 'Continue with Google', icon: 'logo-google', color: '#DB4437' },
  { id: 'apple', label: 'Continue with Apple', icon: 'logo-apple', color: '#111827' },
  { id: 'facebook', label: 'Continue with Facebook', icon: 'logo-facebook', color: '#1877F2' },
] as const;

export function AuthSocialButtons({
  disabled,
  onPress,
}: {
  disabled?: boolean;
  onPress: (provider: 'google' | 'apple' | 'facebook') => void;
}) {
  return (
    <View style={styles.wrap}>
      {SOCIALS.map((item) => (
        <TouchableOpacity
          key={item.id}
          activeOpacity={0.9}
          style={styles.button}
          onPress={() => onPress(item.id)}
          disabled={disabled}
        >
          <Ionicons name={item.icon} size={18} color={item.color} />
          <Text style={styles.label}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  button: {
    minHeight: 58,
    borderRadius: 20,
    backgroundColor: '#F8FBFC',
    borderWidth: 1,
    borderColor: '#E2EBEF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    color: '#1F2937',
    fontFamily: Fonts.medium,
  },
});
