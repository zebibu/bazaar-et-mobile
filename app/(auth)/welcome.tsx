import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Btn } from '../../src/components/shared/AppButton';
import { Fonts } from '../../src/constants/typography';

export default function WelcomeAuthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={[styles.topSafeArea, { height: insets.top }]} />
      <LinearGradient colors={['#F5FBF9', '#EAF7F3']} style={[styles.hero, { paddingTop: 18 }]}>
        <Text style={styles.logo}>BAZAAR</Text>
        <View style={styles.contentCard}>
          <Text style={styles.eyebrow}>Trusted marketplace access</Text>
          <Text style={styles.title}>Buy, sell, and chat with confidence.</Text>
          <Text style={styles.subtitle}>
            Sign in to continue with your saved favorites, delivery choices, orders, and messages across Ethiopia.
          </Text>

          <View style={styles.featureList}>
            {[
              'Fast posting in under a minute',
              'Secure marketplace conversations',
              'Local delivery and meet-up support',
            ].map((item) => (
              <View key={item} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Ionicons name="checkmark" size={14} color="#0E8E84" />
                </View>
                <Text style={styles.featureText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </LinearGradient>

      <View style={styles.footerCard}>
        <Btn title="Sign in" onPress={() => router.push('/(auth)/login')} fullWidth size="lg" />
        <Btn
          title="Create account"
          onPress={() => router.push('/(auth)/register')}
          variant="outline"
          fullWidth
          size="lg"
          style={{ marginTop: 12 }}
        />
        <TouchableOpacity onPress={() => router.replace('/onboarding')} style={styles.secondaryLink}>
          <Text style={styles.secondaryLinkText}>Back to onboarding</Text>
        </TouchableOpacity>
      </View>
      <View style={[styles.bottomSafeArea, { height: Math.max(insets.bottom, 24) }]} />
    </View>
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
  hero: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  logo: {
    fontSize: 22,
    letterSpacing: 3.2,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  contentCard: {
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 26,
    shadowColor: '#102A43',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  eyebrow: {
    fontSize: 12,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
    marginBottom: 10,
  },
  title: {
    fontSize: 34,
    lineHeight: 39,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 23,
    color: '#61727D',
    fontFamily: Fonts.regular,
  },
  featureList: {
    marginTop: 24,
    gap: 14,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7F4',
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
    color: '#344551',
    fontFamily: Fonts.medium,
  },
  footerCard: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  secondaryLink: {
    marginTop: 16,
    alignItems: 'center',
  },
  secondaryLinkText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#748590',
    fontFamily: Fonts.medium,
  },
  bottomSafeArea: {
    backgroundColor: '#FFFFFF',
  },
});
