// ─── Entry Point — Redirects based on auth state ─────────────────────────────
import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { Colors } from '../src/constants/colors';

export default function Index() {
  const router  = useRouter();
  const { user, isAuthLoading } = useApp();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.replace('/onboarding');
      return;
    }
    router.replace('/(profile)/home');
  }, [user, isAuthLoading]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primaryDark }}>
      <ActivityIndicator size="large" color={Colors.gold} />
    </View>
  );
}
