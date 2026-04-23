/**
 * BannerSlider — auto-scrolling hero banner for the Home screen.
 * Mirrors the web app's hero carousel with the same overlay + CTA style.
 */
import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { Images, type BannerItem } from '../../constants/images';

const { width: W } = Dimensions.get('window');
const BANNER_H = 200;
const AUTO_MS  = 4000;

export function BannerSlider() {
  const router   = useRouter();
  const listRef  = useRef<FlatList<BannerItem>>(null);
  const timer    = useRef<ReturnType<typeof setInterval>>();
  const [idx, setIdx] = useState(0);
  const data = Images.banners;

  const advance = useCallback(() => {
    setIdx(prev => {
      const next = (prev + 1) % data.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      return next;
    });
  }, [data.length]);

  useEffect(() => {
    timer.current = setInterval(advance, AUTO_MS);
    return () => clearInterval(timer.current);
  }, [advance]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIdx = Math.round(e.nativeEvent.contentOffset.x / W);
    if (newIdx !== idx) setIdx(newIdx);
  };

  return (
    <View style={styles.root}>
      <FlatList
        ref={listRef}
        data={data}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.95}
            style={{ width: W }}
            onPress={() => router.push(item.route as any)}
          >
            <View style={styles.slide}>
              {/* Background image */}
              <Image
                source={{ uri: item.image }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={300}
              />
              {/* Dark overlay */}
              <View style={[StyleSheet.absoluteFill, { backgroundColor: item.overlay }]} />

              {/* Content */}
              <View style={styles.content}>
                <View style={styles.badge}>
                  <Text style={styles.badgeTxt}>🇪🇹 Bazaar.ET</Text>
                </View>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.sub} numberOfLines={1}>{item.subtitle}</Text>
                <View style={styles.ctaRow}>
                  <View style={styles.ctaBtn}>
                    <Text style={styles.ctaTxt}>{item.cta} →</Text>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Dot indicators */}
      <View style={styles.dots}>
        {data.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              listRef.current?.scrollToIndex({ index: i, animated: true });
              setIdx(i);
            }}
          >
            <View style={[styles.dot, i === idx && styles.dotActive]} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: Colors.gray200,
    height: BANNER_H + 24,
  },
  slide: {
    height: BANNER_H,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  content: {
    padding: 16,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(252,221,9,0.25)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(252,221,9,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 8,
  },
  badgeTxt: { fontSize: 11, color: '#FCDD09', fontWeight: '700' },
  title:    { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 4, lineHeight: 22 },
  sub:      { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 10 },
  ctaRow:   { flexDirection: 'row' },
  ctaBtn: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  ctaTxt: { fontSize: 12, fontWeight: '700', color: Colors.primaryDark },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 24,
    gap: 6,
  },
  dot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: Colors.gray300,
  },
  dotActive: {
    width: 20, backgroundColor: Colors.primary,
  },
});
