import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { Fonts } from '../../src/constants/typography';

const BENEFITS = [
  'Spotlight your listings faster',
  'Track your selling activity in one place',
  'Get account perks as Bazaar grows',
];

export default function ClubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Bazaar Club" subtitle="A Bazaar version of the club area: benefits, visibility, and account perks." />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 18 }}>
        <View style={styles.hero}>
          <Text style={styles.heroBadge}>CLUB</Text>
          <Text style={styles.heroTitle}>One account for buying and selling</Text>
          <Text style={styles.heroCopy}>Keep the same Wallapop-style idea, but tailored to Bazaar: one place to manage your marketplace activity and unlock future extras.</Text>
        </View>
        <View style={styles.card}>
          {BENEFITS.map((item) => (
            <View key={item} style={styles.benefitRow}>
              <Ionicons name="checkmark-outline" size={22} color="#0BAA95" />
              <Text style={styles.benefitText}>{item}</Text>
            </View>
          ))}
        </View>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/(profile)/sell')} activeOpacity={0.9}>
          <Text style={styles.primaryBtnText}>Start selling</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F7F9' },
  hero: { backgroundColor: '#22313F', borderRadius: 28, padding: 22 },
  heroBadge: { alignSelf: 'flex-start', fontSize: 12, color: '#9DEBE0', fontFamily: Fonts.bold, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  heroTitle: { marginTop: 14, fontSize: 27, lineHeight: 33, color: '#FFFFFF', fontFamily: Fonts.bold },
  heroCopy: { marginTop: 10, fontSize: 14, lineHeight: 22, color: '#D0D9DE', fontFamily: Fonts.regular },
  card: { marginTop: 14, backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  benefitText: { flex: 1, fontSize: 15, color: '#22313F', fontFamily: Fonts.regular },
  primaryBtn: { marginTop: 16, height: 50, borderRadius: 25, backgroundColor: '#46D0BF', alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { fontSize: 15, color: '#22313F', fontFamily: Fonts.bold },
});
