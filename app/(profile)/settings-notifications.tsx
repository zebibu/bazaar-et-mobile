import React from 'react';
import { Redirect } from 'expo-router';

export default function SettingsNotificationsRedirect() {
  return <Redirect href="/(profile)/notification-settings" />;
}
