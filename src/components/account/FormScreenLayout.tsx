import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackHeader } from './BackHeader';

export function FormScreenLayout({
  title,
  subtitle,
  children,
  footer,
  rightLabel,
  onRightPress,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  rightLabel?: string;
  onRightPress?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={{ height: insets.top, backgroundColor: '#F5F8FA' }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (footer ? 120 : 24) }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BackHeader title={title} rightLabel={rightLabel} onRightPress={onRightPress} />
          {subtitle ? <View style={styles.subtitleWrap}>{subtitle}</View> : null}
          <View style={styles.body}>{children}</View>
        </ScrollView>
        {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FA',
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    minWidth: 0,
  },
  subtitleWrap: {
    marginTop: 8,
  },
  body: {
    marginTop: 18,
    gap: 14,
    minWidth: 0,
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: '#F5F8FA',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E4ECEF',
  },
});
