import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function TransactionItem({
  kind,
  title,
  subtitle,
  amount,
  onPress,
}: {
  kind: 'credit' | 'debit';
  title: string;
  subtitle?: string;
  amount: string | number;
  onPress?: () => void;
}) {
  const positive = kind === 'credit';

  const content = (
    <View style={styles.row}>
      <View style={[styles.iconWrap, positive ? styles.creditBg : styles.debitBg]}>
        <Ionicons name={positive ? 'arrow-down-outline' : 'arrow-up-outline'} size={18} color={positive ? '#157A67' : '#A86807'} />
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Text style={[styles.amount, positive ? styles.creditText : styles.debitText]}>{amount}</Text>
    </View>
  );

  if (!onPress) return content;
  return <TouchableOpacity activeOpacity={0.92} onPress={onPress}>{content}</TouchableOpacity>;
}

const styles = StyleSheet.create({
  row: {
    minHeight: 66,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditBg: { backgroundColor: '#E8FAF4' },
  debitBg: { backgroundColor: '#FFF4E2' },
  textWrap: { flex: 1, minWidth: 0 },
  title: {
    fontSize: 15,
    color: '#17242E',
    fontFamily: Fonts.medium,
    flexShrink: 1,
  },
  subtitle: {
    marginTop: 3,
    fontSize: 12,
    color: '#75858F',
    fontFamily: Fonts.regular,
    flexShrink: 1,
  },
  amount: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    flexShrink: 1,
    textAlign: 'right',
  },
  creditText: { color: '#157A67' },
  debitText: { color: '#A86807' },
});
