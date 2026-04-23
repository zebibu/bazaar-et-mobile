import React from 'react';
import { Text } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';

export default function SafetyCenterScreen() {
  return (
    <AccountScreen title="Safety Center" subtitle="Buyer and seller safety tips for Ethiopian marketplace trading.">
      <SectionCard title="Meet-up tips">
        <Text style={{ color: '#71808A' }}>Choose public places like Bole, Megenagna, or Piassa, keep chat inside Bazaar, and inspect items before payment.</Text>
      </SectionCard>
      <SectionCard title="Delivery tips">
        <Text style={{ color: '#71808A' }}>Confirm delivery method, address, and ETB payment details before handing over your product.</Text>
      </SectionCard>
    </AccountScreen>
  );
}
