import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function MenuItemRow({
  icon,
  label,
  subtitle,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
}) {
  const inner = (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={21} color="#22313F" />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.label}>{label}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <View style={styles.right}>
        {value ? <Text style={styles.value}>{value}</Text> : null}
        <Ionicons name="chevron-forward" size={20} color="#8797A2" />
      </View>
    </View>
  );

  if (!onPress) return <View style={styles.staticWrap}>{inner}</View>;

  return (
    <TouchableOpacity activeOpacity={0.88} onPress={onPress}>
      {inner}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  staticWrap: {
    borderRadius: 18,
  },
  row: {
    minHeight: 76,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F6F8',
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
    paddingTop: 1,
  },
  label: {
    fontSize: 17,
    lineHeight: 22,
    color: '#1B2933',
    fontFamily: Fonts.medium,
  },
  subtitle: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 19,
    color: '#7C8B95',
    fontFamily: Fonts.regular,
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 10,
    flexShrink: 0,
  },
  value: {
    fontSize: 14,
    color: '#0F8F85',
    fontFamily: Fonts.medium,
  },
});
