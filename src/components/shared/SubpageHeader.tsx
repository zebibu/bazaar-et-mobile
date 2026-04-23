import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '../../constants/typography';

export function SubpageHeader({
  title,
  subtitle,
  rightLabel,
  onRightPress,
}: {
  title: string;
  subtitle?: string;
  rightLabel?: string;
  onRightPress?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topRow}>
        <View style={styles.iconSpacer} />
        {rightLabel ? (
          <TouchableOpacity onPress={onRightPress} activeOpacity={0.85}>
            <Text style={styles.rightLabel}>{rightLabel}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.iconSpacer} />
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  topRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconSpacer: {
    width: 30,
    height: 30,
  },
  rightLabel: {
    fontSize: 15,
    color: '#10B8A6',
    fontFamily: Fonts.bold,
  },
  title: {
    fontSize: 29,
    lineHeight: 36,
    color: '#22313F',
    fontFamily: Fonts.bold,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
    color: '#6D7C87',
    fontFamily: Fonts.regular,
  },
});
