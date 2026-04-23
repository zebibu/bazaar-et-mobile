import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

interface Props {
  label:     string;
  value:     string;
  icon:      keyof typeof Ionicons.glyphMap;
  gradient?: [string, string];
  trend?:    string;
  trendUp?:  boolean;
}

export function StatCard({ label, value, icon, gradient = ['#055C1F', '#078930'], trend, trendUp }: Props) {
  return (
    <View style={styles.card}>
      <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconWrap}>
        <Ionicons name={icon} size={22} color={Colors.white} />
      </LinearGradient>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {trend && (
        <View style={styles.trendRow}>
          <Ionicons
            name={trendUp ? 'trending-up' : 'trending-down'}
            size={12}
            color={trendUp ? Colors.success : Colors.danger}
          />
          <Text style={[styles.trendTxt, { color: trendUp ? Colors.success : Colors.danger }]}>{trend}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: Colors.white,
    borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
    minWidth: 0,
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  value: { fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 4 },
  label: { fontSize: 12, color: Colors.gray500, fontWeight: '500' },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  trendTxt: { fontSize: 11, fontWeight: '600' },
});
