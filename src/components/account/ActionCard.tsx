import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function ActionCard({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={onPress}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={22} color="#1F2B34" />
      </View>
      <Text style={styles.label} numberOfLines={2}>{label}</Text>
      {value ? <Text style={styles.value}>{value}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 118,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: '#102A43',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF5F7',
  },
  label: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 18,
    color: '#1B2933',
    fontFamily: Fonts.medium,
    flexShrink: 1,
  },
  value: {
    marginTop: 6,
    fontSize: 17,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
});
