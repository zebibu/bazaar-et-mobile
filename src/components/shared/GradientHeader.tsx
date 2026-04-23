import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';

interface Props {
  title:         string;
  subtitle?:     string;
  showBack?:     boolean;
  rightElement?: React.ReactNode;
  compact?:      boolean;
}

export function GradientHeader({ title, subtitle, showBack = false, rightElement, compact = false }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={['#033D14', '#055C1F', '#078930']}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[styles.container, { paddingTop: insets.top + (compact ? 8 : 12) }]}
    >
      <View style={styles.row}>
        {showBack ? <View style={styles.backSpacer} /> : null}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {rightElement && <View style={styles.right}>{rightElement}</View>}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20, paddingBottom: 18,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  backSpacer: {
    width: 30,
    height: 30,
  },
  titleBlock: { flex: 1 },
  title: {
    fontSize: 20, fontWeight: '700', color: Colors.white,
  },
  subtitle: {
    fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2,
  },
  right: { marginLeft: 'auto' },
});
