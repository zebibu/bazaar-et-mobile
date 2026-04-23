import React from 'react';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SettingsRow } from '../../src/components/account/SettingsRow';
import { useLang } from '../../src/context/LanguageContext';
import { useApp } from '../../src/context/AppContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useApp();
  const { lang, t } = useLang();
  return (
    <AccountScreen title={t.settingsTitle} subtitle={t.settingsSub}>
      <SettingsRow icon="person-outline" label="Account Settings" onPress={() => router.push('/(profile)/account-settings')} />
      <SettingsRow
        icon="storefront-outline"
        label="Account Type"
        value={user?.accountType === 'shop_owner' ? 'Shop owner' : 'Personal'}
        onPress={() => router.push('/(profile)/settings-account-type')}
      />
      <SettingsRow icon="notifications-outline" label={t.notifications} onPress={() => router.push('/(profile)/notification-settings')} />
      <SettingsRow icon="language-outline" label={t.language} value={lang === 'am' ? t.amharic : t.english} onPress={() => router.push('/(profile)/language-settings')} />
      <SettingsRow icon="lock-closed-outline" label={t.privacy} onPress={() => router.push('/(profile)/privacy-settings')} />
      <SettingsRow icon="shield-half-outline" label={t.security} onPress={() => router.push('/(profile)/security-settings')} />
      <SettingsRow icon="sparkles-outline" label={t.smartSuggestions} onPress={() => router.push('/(profile)/settings-suggestions')} />
      <SettingsRow icon="document-text-outline" label={t.legal} onPress={() => router.push('/(profile)/settings-legal')} />
      <SettingsRow icon="location-outline" label={t.savedAddresses} onPress={() => router.push('/(profile)/saved-addresses')} />
    </AccountScreen>
  );
}
