import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { TrustSummaryCard } from '../../src/components/account/TrustSummaryCard';
import { verificationItems } from '../../src/features/account/mockAccountData';
import { VerificationStatusCard } from '../../src/components/account/VerificationStatusCard';

export default function TrustCenterScreen() {
  const router = useRouter();

  return (
    <AccountScreen title="Trust Center" subtitle="Phone, identity, ratings, and safety in one trust-focused dashboard.">
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <TrustSummaryCard icon="call-outline" title="Phone status" value="Verified" tint="#0E8E84" />
        <TrustSummaryCard icon="star-outline" title="Rating" value="4.8 / 5" tint="#F2A93C" />
      </View>
      {verificationItems.map((item) => <VerificationStatusCard key={item.id} item={item} />)}
      <MenuItemRow icon="call-outline" label="Phone Verification" subtitle="Verify or re-check your number" onPress={() => router.push('/(profile)/phone-verification')} />
      <MenuItemRow icon="id-card-outline" label="Identity Verification" subtitle="Upload ID placeholder and progress steps" onPress={() => router.push('/(profile)/identity-verification')} />
      <MenuItemRow icon="star-outline" label="Reviews & Ratings" subtitle="Open detailed marketplace reviews" onPress={() => router.push('/(profile)/reviews-ratings')} />
      <MenuItemRow icon="shield-outline" label="Safety Center" subtitle="Avoid scams and risky meetups" onPress={() => router.push('/(profile)/safety-center')} />
      <MenuItemRow icon="ban-outline" label="Blocked Users" subtitle="Manage people blocked from contacting you" onPress={() => router.push('/(profile)/blocked-users')} />
      <MenuItemRow icon="document-text-outline" label="Report History" subtitle="See previous reports submitted to support" onPress={() => router.push('/(profile)/report-history')} />
    </AccountScreen>
  );
}
