import React from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SettingsRow } from '../../src/components/account/SettingsRow';
import { useLang } from '../../src/context/LanguageContext';

export default function LanguageSettingsScreen() {
  const { lang, setLang, t } = useLang();

  return (
    <AccountScreen title={t.languageSettingsTitle} subtitle={t.chooseLanguage}>
      <SettingsRow icon="globe-outline" label={t.english} value={lang === 'en' ? t.current : undefined} onPress={() => setLang('en')} />
      <SettingsRow icon="globe-outline" label={t.amharic} value={lang === 'am' ? t.current : undefined} onPress={() => setLang('am')} />
    </AccountScreen>
  );
}
