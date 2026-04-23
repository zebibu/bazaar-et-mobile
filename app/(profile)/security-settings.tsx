import React from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SettingsRow } from '../../src/components/account/SettingsRow';

export default function SecuritySettingsScreen() {
  return (
    <AccountScreen title="Security Settings">
      <SettingsRow icon="key-outline" label="Change password" />
      <SettingsRow icon="shield-checkmark-outline" label="Two-factor authentication" value="Placeholder" />
      <SettingsRow icon="desktop-outline" label="Login sessions" value="2 active" />
    </AccountScreen>
  );
}
