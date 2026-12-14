import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { startMonitoring } from '@/src/services/sms/monitor';
import { smsProvider } from '@/src/services/sms/SmsProvider';
import { settings } from '@/src/services/storage/settings';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const [loaded] = useFonts({ SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf') });
  const [ready, setReady] = useState(false);

  // First launch gate: no consent -> onboarding. Consent + opt-in + permission -> start SMS monitoring.
  useEffect(() => {
    (async () => {
      const consent = await settings.hasConsent();
      if (!consent) {
        setReady(true);
        router.replace('/onboarding');
        return;
      }
      if ((await settings.isMonitorEnabled()) && (await smsProvider.hasAccess())) startMonitoring();
      setReady(true);
    })();
  }, [router]);

  useEffect(() => {
    if (loaded && ready) SplashScreen.hideAsync();
  }, [loaded, ready]);

  if (!loaded || !ready) return null;

  return (
    <ThemeProvider value={DarkTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="message/[id]" options={{ title: 'Message details' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
