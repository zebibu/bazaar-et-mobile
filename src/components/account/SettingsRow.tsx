import React from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function SettingsRow({
  icon,
  label,
  value,
  onPress,
  toggleValue,
  onToggle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
}) {
  const content = (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={20} color="#15232D" />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      {typeof toggleValue === 'boolean' ? (
        <Switch value={toggleValue} onValueChange={onToggle} trackColor={{ false: '#DCE5E8', true: '#77D8CF' }} thumbColor="#FFFFFF" />
      ) : (
        <View style={styles.right}>
          {value ? <Text style={styles.value}>{value}</Text> : null}
          <Ionicons name="chevron-forward" size={20} color="#8B9AA4" />
        </View>
      )}
    </View>
  );

  if (!onPress || typeof toggleValue === 'boolean') return <View style={styles.wrap}>{content}</View>;
  return <TouchableOpacity activeOpacity={0.92} onPress={onPress} style={styles.wrap}>{content}</TouchableOpacity>;
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
  },
  row: {
    minHeight: 68,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F6F8',
  },
  label: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.medium,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  value: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
});
