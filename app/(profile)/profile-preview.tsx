import React from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { ProfileHeader } from '../../src/components/account/ProfileHeader';
import { useApp } from '../../src/context/AppContext';

export default function PublicProfilePreviewScreen() {
  const { user } = useApp();

  return (
    <AccountScreen title="Public Profile Preview" subtitle="How people see you from listings and chat.">
      <ProfileHeader
        name={user?.shopName ?? user?.name ?? 'Bazaar user'}
        subtitle={`Member since 2024 · ${user?.shopCity ?? 'Addis Ababa'}`}
        verified
        rating={user?.ratingAverage ?? 4.8}
        avatarUrl={user?.avatarUrl}
      />
    </AccountScreen>
  );
}
