import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Fonts } from '../../constants/typography';

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  showBack?: boolean;
  footer?: React.ReactNode;
  topRight?: React.ReactNode;
};

export function AuthScaffold({
  title,
  subtitle,
  children,
  showBack = false,
  footer,
  topRight,
}: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.screen}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={[styles.topSafeArea, { height: insets.top }]} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={['#F5FBF9', '#EAF7F3']} style={[styles.header, { paddingTop: 16 }]}>
          <View style={styles.glowLarge} />
          <View style={styles.glowSmall} />
          <View style={styles.headerTop}>
            {showBack ? (
              <TouchableOpacity activeOpacity={0.88} onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={20} color="#1B2933" />
              </TouchableOpacity>
            ) : <View style={styles.backSpacer} />}
            <Text style={styles.logo}>BAZAAR</Text>
            <View style={styles.topRight}>{topRight}</View>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.eyebrowRow}>
              <Text style={styles.heroEyebrow}>Safe marketplace access</Text>
              <View style={styles.eyebrowBadge}>
                <Text style={styles.eyebrowBadgeText}>ETB</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>{title}</Text>
            <Text style={styles.heroSubtitle}>{subtitle}</Text>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.bodyCard}>
            {children}
            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.bottomSafeArea, { height: Math.max(insets.bottom, 24) }]} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topSafeArea: {
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 26,
    overflow: 'hidden',
  },
  glowLarge: {
    position: 'absolute',
    top: 46,
    right: -72,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: 'rgba(14,142,132,0.10)',
  },
  glowSmall: {
    position: 'absolute',
    left: -34,
    top: 132,
    width: 118,
    height: 118,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.56)',
  },
  headerTop: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(16,42,67,0.06)',
  },
  backSpacer: {
    width: 42,
  },
  topRight: {
    minWidth: 42,
    alignItems: 'flex-end',
  },
  logo: {
    fontSize: 21,
    letterSpacing: 3,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  heroCard: {
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 22,
    paddingVertical: 22,
    shadowColor: '#102A43',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(14,142,132,0.08)',
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroEyebrow: {
    fontSize: 12,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  eyebrowBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#E8F7F4',
  },
  eyebrowBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  heroTitle: {
    fontSize: 31,
    lineHeight: 36,
    color: '#17242E',
    fontFamily: Fonts.bold,
    marginTop: 12,
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: '#6B7B86',
    fontFamily: Fonts.regular,
  },
  body: {
    flex: 1,
    marginTop: -14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  bodyCard: {
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 22,
    shadowColor: '#102A43',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  footer: {
    marginTop: 18,
  },
  bottomSafeArea: {
    backgroundColor: '#FFFFFF',
  },
});
