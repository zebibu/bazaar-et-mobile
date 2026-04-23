import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Fonts } from '../../constants/typography';
import { EthiopiaDeliveryMethod } from '../../features/delivery/types';

type DeliveryMethodOption = {
  id: EthiopiaDeliveryMethod;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type Props = {
  value: EthiopiaDeliveryMethod;
  options: DeliveryMethodOption[];
  onChange: (method: EthiopiaDeliveryMethod) => void;
};

export function DeliveryMethodSelector({ value, options, onChange }: Props) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const active = option.id === value;
        return (
          <TouchableOpacity
            key={option.id}
            style={[styles.card, active && styles.cardActive]}
            activeOpacity={0.9}
            onPress={() => onChange(option.id)}
          >
            <View style={styles.cardLeft}>
              <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                <Ionicons name={option.icon} size={22} color={active ? '#111C25' : '#6E8797'} />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.title}>{option.title}</Text>
                <Text style={styles.description}>{option.description}</Text>
              </View>
            </View>
            <View style={[styles.radio, active && styles.radioActive]}>
              {active ? <View style={styles.radioDot} /> : null}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#D8E4EA',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardActive: {
    borderColor: '#111C25',
    shadowColor: '#111C25',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 2,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#F2F7F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: '#DDF8F3',
  },
  textWrap: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: '#6E8797',
    fontFamily: Fonts.regular,
  },
  radio: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#9BB0BD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: '#111C25',
  },
  radioDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#111C25',
  },
});
