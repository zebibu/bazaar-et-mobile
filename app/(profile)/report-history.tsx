import React from 'react';
import { Text } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';

export default function ReportHistoryScreen() {
  return (
    <AccountScreen title="Report History" subtitle="Previous reports submitted for chats, listings, or payments.">
      <SectionCard title="No open reports">
        <Text style={{ color: '#71808A' }}>Report records can appear here later with status and moderation outcome.</Text>
      </SectionCard>
    </AccountScreen>
  );
}
