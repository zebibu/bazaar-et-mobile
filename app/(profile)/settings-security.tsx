import React from 'react';
import { Redirect } from 'expo-router';

export default function SettingsSecurityRedirect() {
  return <Redirect href="/(profile)/security-settings" />;
}
