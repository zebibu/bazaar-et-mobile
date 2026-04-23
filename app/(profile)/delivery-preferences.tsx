import React, { useState } from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SettingsRow } from '../../src/components/account/SettingsRow';

export default function DeliveryPreferencesScreen() {
  const [notify, setNotify] = useState(true);

  return (
    <AccountScreen title="Delivery Preferences" subtitle="Set your preferred delivery defaults for checkout and orders.">
      <SettingsRow icon="trail-sign-outline" label="Preferred delivery method" value="Meet in person" />
      <SettingsRow icon="location-outline" label="Preferred address" value="Home · Bole" />
      <SettingsRow icon="call-outline" label="Contact preference" value="Call before arrival" />
      <SettingsRow icon="notifications-outline" label="Order delivery notifications" toggleValue={notify} onToggle={setNotify} />
    </AccountScreen>
  );
}
