import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { Fonts } from '../../src/constants/typography';

const options = [
  { title: 'Telebirr', subtitle: 'Add a mobile wallet number for payouts and faster checkout.', icon: 'phone-portrait-outline', route: '/(profile)/add-telebirr-method' },
  { title: 'CBE Birr', subtitle: 'Use your CBE Birr mobile number linked to your account.', icon: 'logo-bitcoin', route: '/(profile)/add-cbebirr-method' },
  { title: 'Chapa / Card', subtitle: 'Save a card for secure online payment and refunds.', icon: 'card-outline', route: '/(profile)/add-card-method' },
  { title: 'Bank Account', subtitle: 'Receive payouts into your preferred Ethiopian bank.', icon: 'business-outline', route: '/(profile)/add-bank-account-method' },
];

export default function AddPaymentMethodScreen() {
  const router = useRouter();

  return (
    <FormScreenLayout title="Add Payment Method" subtitle={<Text style={styles.subtitle}>Choose the method you want to add. Each one uses its own secure form.</Text>}>
      <SectionCard title="Select a method">
        <View style={styles.optionList}>
          {options.map((option) => (
            <TouchableOpacity key={option.title} activeOpacity={0.92} style={styles.optionCard} onPress={() => router.push(option.route as any)}>
              <View style={styles.iconWrap}>
                <Ionicons name={option.icon as any} size={22} color="#15232D" />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.title}>{option.title}</Text>
                <Text style={styles.copy}>{option.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8C9BA5" />
            </TouchableOpacity>
          ))}
        </View>
      </SectionCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: '#75858F',
  },
  optionList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#F4F7F8',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  copy: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#75858F',
    fontFamily: Fonts.regular,
  },
});
