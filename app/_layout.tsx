// ─── Root Layout ──────────────────────────────────────────────────────────────
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts as useInterFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import { useFonts as usePoppinsFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { AppProvider } from '../src/context/AppContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { NotificationToast } from '../src/components/shared/NotificationToast';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [interLoaded] = useInterFonts({
    Inter_400Regular,
    Inter_500Medium,
  });
  const [poppinsLoaded] = usePoppinsFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const fontsLoaded = interLoaded && poppinsLoaded;

  useEffect(() => {
    if (!fontsLoaded) return;

    const timer = setTimeout(() => SplashScreen.hideAsync(), 100);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LanguageProvider>
          <AppProvider>
            <StatusBar style="light" translucent={false} backgroundColor="#033D14" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
              <Stack.Screen name="(profile)" options={{ animation: 'fade' }} />
              <Stack.Screen name="chat/[orderId]" options={{ animation: 'slide_from_right' }} />
            </Stack>
            <NotificationToast />
          </AppProvider>
        </LanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
