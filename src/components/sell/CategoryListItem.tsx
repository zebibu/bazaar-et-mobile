import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function CategoryListItem({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.88} style={[styles.row, selected && styles.rowSelected]} onPress={onPress}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={[styles.radio, selected && styles.radioActive]}>
        {selected ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowSelected: {
    borderWidth: 2,
    borderColor: '#1D2B34',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: '#1B2933',
    fontFamily: Fonts.medium,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#74838D',
    fontFamily: Fonts.regular,
  },
  radio: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#BCCBD3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    backgroundColor: '#1D2B34',
    borderColor: '#1D2B34',
  },
});
