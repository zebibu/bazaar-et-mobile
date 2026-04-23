import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../../constants/typography';
import { PrimaryButton } from '../../../components/sell/PrimaryButton';

export function SellStartScreen({
  onStart,
  onShortcut,
}: {
  onStart: () => void;
  onShortcut: (type: 'phone' | 'laptop' | 'audio') => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <View style={styles.orb}>
          <Ionicons name="shirt-outline" size={28} color="#7A189E" />
          <Ionicons name="camera-outline" size={30} color="#7A189E" />
          <Ionicons name="phone-portrait-outline" size={28} color="#7A189E" />
        </View>
      </View>
      <Text style={styles.title}>Sell an item</Text>
      <Text style={styles.copy}>
        Post in under a minute. Add photos, write a clean title, set an ETB price, and choose how buyers receive it.
      </Text>

      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>Quick tips</Text>
        <Text style={styles.tipText}>Use clear photos, mention condition honestly, and pick the nearest Addis pickup area for better trust.</Text>
      </View>

      <View style={styles.shortcutRow}>
        <ShortcutChip icon="phone-portrait-outline" label="Sell phone" onPress={() => onShortcut('phone')} />
        <ShortcutChip icon="laptop-outline" label="Sell laptop" onPress={() => onShortcut('laptop')} />
        <ShortcutChip icon="headset-outline" label="Sell audio" onPress={() => onShortcut('audio')} />
      </View>

      <PrimaryButton label="Start" onPress={onStart} />
    </View>
  );
}

function ShortcutChip({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.shortcutChip} onPress={onPress} activeOpacity={0.88}>
      <Ionicons name={icon} size={18} color="#22313F" />
      <Text style={styles.shortcutLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    gap: 18,
  },
  hero: {
    alignItems: 'center',
  },
  orb: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#FF8BD7',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  title: {
    fontSize: 42,
    lineHeight: 46,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  copy: {
    fontSize: 18,
    lineHeight: 27,
    color: '#435560',
    fontFamily: Fonts.regular,
  },
  tipCard: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  tipTitle: {
    fontSize: 15,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  tipText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
    color: '#6F808B',
    fontFamily: Fonts.regular,
  },
  shortcutRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  shortcutChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  shortcutLabel: {
    fontSize: 14,
    color: '#22313F',
    fontFamily: Fonts.medium,
  },
});
