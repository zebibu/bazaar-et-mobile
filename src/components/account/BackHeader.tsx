import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function BackHeader({
  title,
  rightLabel,
  onRightPress,
}: {
  title: string;
  rightLabel?: string;
  onRightPress?: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.spacer} />
      <Text style={styles.title}>{title}</Text>
      {rightLabel ? (
        <TouchableOpacity style={styles.rightButton} activeOpacity={0.9} onPress={onRightPress}>
          <Text style={styles.rightLabel}>{rightLabel}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  title: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    color: '#15232D',
    fontFamily: Fonts.bold,
    paddingTop: 6,
  },
  rightButton: {
    minWidth: 30,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingTop: 8,
  },
  rightLabel: {
    fontSize: 14,
    color: '#0D8F84',
    fontFamily: Fonts.medium,
  },
  spacer: {
    width: 30,
  },
});
