import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { draftListings } from '../../../src/features/account/mockAccountData';

export default function DraftEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const draft = draftListings.find((item) => item.id === id);

  return (
    <AccountScreen title="Draft Edit">
      <SectionCard title={draft?.title ?? 'Draft'}>
        <Text style={{ color: '#71808A' }}>This draft can resume into the sell wizard with saved title, category, price, and location when the full autosave flow is connected.</Text>
      </SectionCard>
    </AccountScreen>
  );
}
