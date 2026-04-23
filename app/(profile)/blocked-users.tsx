import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { blockedUsers } from '../../src/features/account/mockAccountData';

export default function BlockedUsersScreen() {
  return (
    <AccountScreen title="Blocked Users" subtitle="People blocked from messaging or negotiating with you.">
      {blockedUsers.map((item) => (
        <TouchableOpacity key={item.id} activeOpacity={0.92}>
          <SectionCard title={item.name}>
            <Text style={{ color: '#71808A' }}>{item.reason} · {item.createdAt}</Text>
          </SectionCard>
        </TouchableOpacity>
      ))}
    </AccountScreen>
  );
}
