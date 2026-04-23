import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, type StatusKey } from '../../constants/colors';

interface Props {
  status: string;
  small?: boolean;
}

export function StatusBadge({ status, small = false }: Props) {
  const key = status.toUpperCase() as StatusKey;
  const colors = Colors.statusColors[key] ?? { bg: Colors.gray100, text: Colors.gray600, dot: Colors.gray400 };

  return (
    <View style={[styles.pill, { backgroundColor: colors.bg }, small && styles.small]}>
      <View style={[styles.dot, { backgroundColor: colors.dot }]} />
      <Text style={[styles.txt, { color: colors.text }, small && styles.smallTxt]}>{formatStatus(status)}</Text>
    </View>
  );
}

function formatStatus(s: string) {
  return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    alignSelf: 'flex-start',
  },
  small: { paddingHorizontal: 7, paddingVertical: 2 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  txt: { fontSize: 12, fontWeight: '600' },
  smallTxt: { fontSize: 10 },
});
