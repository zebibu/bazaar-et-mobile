import React from 'react';
import { Text } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';

export default function IdentityVerificationScreen() {
  return (
    <AccountScreen title="Identity Verification" subtitle="Placeholder flow for future ID upload and identity checks.">
      <SectionCard title="Verification steps">
        <Text style={{ color: '#71808A' }}>1. Upload your ID. 2. Confirm name match. 3. Wait for Bazaar review.</Text>
      </SectionCard>
    </AccountScreen>
  );
}
