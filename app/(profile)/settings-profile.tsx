import React from 'react';
import { Redirect } from 'expo-router';

export default function SettingsProfileRedirect() {
  return <Redirect href="/(profile)/profile-edit" />;
}
