import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function AccountEmptyState({
  icon,
  title,
  copy,
  actionLabel,
  onPress,
  compact = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  copy: string;
  actionLabel?: string;
  onPress?: () => void;
  compact?: boolean;
}) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={[styles.iconWrap, compact && styles.iconWrapCompact]}>
        <Ionicons name={icon} size={compact ? 24 : 28} color="#90A0AA" />
      </View>
      <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>
      <Text style={[styles.copy, compact && styles.copyCompact]}>{copy}</Text>
      {actionLabel && onPress ? (
        <TouchableOpacity style={[styles.button, compact && styles.buttonCompact]} onPress={onPress} activeOpacity={0.9}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 44,
  },
  wrapCompact: {
    paddingHorizontal: 20,
    paddingVertical: 28,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EDF4F6',
  },
  iconWrapCompact: {
    width: 52,
    height: 52,
    borderRadius: 20,
  },
  title: {
    marginTop: 16,
    fontSize: 21,
    lineHeight: 27,
    color: '#18262F',
    fontFamily: Fonts.headingBold,
    textAlign: 'center',
  },
  titleCompact: {
    marginTop: 14,
    fontSize: 18,
    lineHeight: 24,
  },
  copy: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
    color: '#6E7E89',
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  copyCompact: {
    fontSize: 13,
    lineHeight: 20,
  },
  button: {
    marginTop: 18,
    height: 48,
    minWidth: 168,
    paddingHorizontal: 22,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#46D0BF',
  },
  buttonCompact: {
    minWidth: 180,
  },
  buttonText: {
    fontSize: 15,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
});
