import React, { useRef, useState } from 'react';
import {
  View, Text, Dimensions, StyleSheet, FlatList,
  TouchableOpacity, NativeScrollEvent, NativeSyntheticEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../src/constants/colors';
import { Images } from '../src/constants/images';
import { Btn } from '../src/components/shared/AppButton';

const { width: W, height: H } = Dimensions.get('window');

const SLIDES = [
  {
    key: '1',
    image: Images.onboarding.slide1,
    overlay: ['rgba(3,61,20,0.35)', 'rgba(3,61,20,0.88)'] as [string, string],
    badge: '🛒  Shop',
    title: 'Shop with Confidence',
    subtitle:
      'Browse thousands of verified listings from trusted Ethiopian sellers. All prices in ETB.',
  },
  {
    key: '2',
    image: Images.onboarding.slide2,
    overlay: ['rgba(5,92,31,0.30)', 'rgba(5,92,31,0.92)'] as [string, string],
    badge: '💰  Sell',
    title: 'Sell & Earn More',
    subtitle:
      'List your items for free. Pay only 5% when you sell. Receive payouts directly to your account.',
  },
  {
    key: '3',
    image: Images.onboarding.slide3,
    overlay: ['rgba(3,61,20,0.25)', 'rgba(3,61,20,0.90)'] as [string, string],
    badge: '🔒  Escrow',
    title: 'Protected by Escrow',
    subtitle:
      'Your money is held safely until you confirm delivery. Full buyer protection on every order.',
  },
  {
    key: '4',
    image: Images.onboarding.slide4,
    overlay: ['rgba(3,61,20,0.20)', 'rgba(3,61,20,0.88)'] as [string, string],
    badge: '🇪🇹  Ethiopia',
    title: 'Made for Ethiopia',
    subtitle:
      'Available in English and Amharic. Fast delivery across all Ethiopian cities.',
  },
];

export default function OnboardingScreen() {
  const insets  = useSafeAreaInsets();
  const router  = useRouter();
  const listRef = useRef<FlatList>(null);
  const [current, setCurrent] = useState(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setCurrent(idx);
  };

  const next = () => {
    if (current < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: current + 1, animated: true });
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  return (
    <View style={styles.root}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={i => i.key}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: W }]}>
            {/* Full-bleed photo */}
            <Image
              source={{ uri: item.image }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={400}
            />

            {/* Gradient overlay — photo is visible at top, dark at bottom */}
            <LinearGradient
              colors={item.overlay}
              locations={[0, 0.55]}
              style={StyleSheet.absoluteFill}
            />

            {/* Top bar */}
            <View style={[styles.topBar, { paddingTop: insets.top + 16 }]}>
              <View>
                <Text style={styles.logo}>BAZAAR</Text>
                <Text style={styles.logoSub}>bazaar.et</Text>
              </View>
              <View style={styles.flagPill}>
                <Text style={styles.flagTxt}>🇪🇹 Ethiopia</Text>
              </View>
            </View>

            {/* Content anchored to bottom half */}
            <View style={styles.content}>
              {/* Category badge */}
              <View style={styles.badgePill}>
                <Text style={styles.badgeTxt}>{item.badge}</Text>
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>

              {/* Mini stats row on last slide */}
              {item.key === '4' && (
                <View style={styles.stats}>
                  {[
                    { v: '12k+', l: 'Listings' },
                    { v: '3.2k', l: 'Sellers' },
                    { v: '4.8★', l: 'Rating' },
                  ].map(s => (
                    <View key={s.l} style={styles.statItem}>
                      <Text style={styles.statVal}>{s.v}</Text>
                      <Text style={styles.statLbl}>{s.l}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        )}
      />

      {/* Bottom controls (white card) */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        {/* Progress dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => listRef.current?.scrollToIndex({ index: i, animated: true })}
            >
              <View style={[styles.dot, i === current && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${((current + 1) / SLIDES.length) * 100}%` },
            ]}
          />
        </View>

        <Btn
          title={current === SLIDES.length - 1 ? '🚀  Get Started' : 'Next →'}
          onPress={next}
          variant="primary"
          size="lg"
          fullWidth
          style={{ marginBottom: 12, marginTop: 8 }}
        />
        <TouchableOpacity onPress={() => router.replace('/(auth)/welcome')}>
          <Text style={styles.skipTxt}>
            {current < SLIDES.length - 1
              ? 'Skip for now'
              : 'Already have an account? Sign in'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.primaryDark },
  slide:   { flex: 1, height: H },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    zIndex: 10,
  },
  logo:    { fontSize: 24, fontWeight: '900', color: Colors.gold, letterSpacing: 4 },
  logoSub: { fontSize: 10, color: 'rgba(252,221,9,0.6)', letterSpacing: 2, marginTop: 1 },
  flagPill: {
    backgroundColor: 'rgba(252,221,9,0.2)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(252,221,9,0.4)',
  },
  flagTxt: { fontSize: 12, color: Colors.gold, fontWeight: '600' },

  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 28,
    paddingBottom: 32,
  },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(252,221,9,0.25)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(252,221,9,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 14,
  },
  badgeTxt: { fontSize: 12, color: Colors.gold, fontWeight: '700' },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: Colors.white,
    marginBottom: 12,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 22,
    marginBottom: 16,
  },

  stats: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    padding: 14,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statVal:  { fontSize: 18, fontWeight: '800', color: Colors.gold },
  statLbl:  { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  bottom: {
    backgroundColor: Colors.white,
    paddingHorizontal: 24,
    paddingTop: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.gray200,
  },
  dotActive: { width: 24, backgroundColor: Colors.primary },

  progressTrack: {
    height: 3,
    backgroundColor: Colors.gray100,
    borderRadius: 2,
    marginBottom: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },

  skipTxt: {
    textAlign: 'center',
    color: Colors.gray500,
    fontSize: 14,
    marginTop: 2,
  },
});
