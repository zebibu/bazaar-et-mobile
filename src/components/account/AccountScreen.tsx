import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '../../constants/typography';
import { BackHeader } from './BackHeader';

export function AccountScreen({
  title,
  subtitle,
  children,
  rightLabel,
  onRightPress,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  rightLabel?: string;
  onRightPress?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={{ height: insets.top, backgroundColor: '#F5F8FA' }} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader title={title} rightLabel={rightLabel} onRightPress={onRightPress} />
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FA',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 19,
    color: '#73828D',
    fontFamily: Fonts.regular,
  },
  body: {
    marginTop: 18,
    gap: 14,
  },
});
