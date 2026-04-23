import React, { useState } from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SettingsRow } from '../../src/components/account/SettingsRow';

export default function NotificationSettingsScreen() {
  const [chat, setChat] = useState(true);
  const [orders, setOrders] = useState(true);
  const [offers, setOffers] = useState(true);
  const [marketing, setMarketing] = useState(false);

  return (
    <AccountScreen title="Notification Settings">
      <SettingsRow icon="mail-outline" label="Chat notifications" toggleValue={chat} onToggle={setChat} />
      <SettingsRow icon="bag-outline" label="Order notifications" toggleValue={orders} onToggle={setOrders} />
      <SettingsRow icon="pricetag-outline" label="Offer notifications" toggleValue={offers} onToggle={setOffers} />
      <SettingsRow icon="megaphone-outline" label="Marketing notifications" toggleValue={marketing} onToggle={setMarketing} />
    </AccountScreen>
  );
}
