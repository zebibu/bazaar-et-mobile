import React, { useState } from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SettingsRow } from '../../src/components/account/SettingsRow';

export default function PrivacySettingsScreen() {
  const [readReceipts, setReadReceipts] = useState(true);
  const [visibility, setVisibility] = useState(true);

  return (
    <AccountScreen title="Privacy Settings">
      <SettingsRow icon="eye-outline" label="Profile visibility" toggleValue={visibility} onToggle={setVisibility} />
      <SettingsRow icon="checkmark-done-outline" label="Read receipts" toggleValue={readReceipts} onToggle={setReadReceipts} />
      <SettingsRow icon="time-outline" label="Activity visibility" value="Visible" />
    </AccountScreen>
  );
}
