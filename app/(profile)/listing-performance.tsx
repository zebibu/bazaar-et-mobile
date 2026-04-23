import React from 'react';
import { View } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { StatsCard } from '../../src/components/account/StatsCard';

export default function ListingPerformanceScreen() {
  return (
    <AccountScreen title="Listing Performance" subtitle="Placeholder analytics for promoted and active listings.">
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <StatsCard label="Weekly views" value="428" />
        <StatsCard label="Saves" value="63" />
        <StatsCard label="Chats started" value="17" />
      </View>
    </AccountScreen>
  );
}
