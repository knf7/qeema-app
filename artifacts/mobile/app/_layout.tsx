import React, { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
  useFonts as useIBMFonts,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import {
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
  useFonts as useTajawalFonts,
} from '@expo-google-fonts/tajawal';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

I18nManager.forceRTL(true);
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const [ibmLoaded, ibmError] = useIBMFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });
  const [tajawalLoaded, tajawalError] = useTajawalFonts({
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
  });

  const fontsLoaded = ibmLoaded && tajawalLoaded;
  const fontError = ibmError || tajawalError;

  // Hide "Made with Replit" badge on web using MutationObserver
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const hide = (el: Element) => {
      (el as HTMLElement).style.setProperty('display', 'none', 'important');
    };

    const check = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      // Badge is typically an iframe or div at bottom-right injected by Replit
      const text = node.textContent ?? '';
      const src  = (node as HTMLIFrameElement).src ?? '';
      if (
        text.toLowerCase().includes('replit') ||
        src.includes('replit') ||
        node.tagName === 'IFRAME'
      ) {
        const style = window.getComputedStyle(node);
        if (style.position === 'fixed' || style.position === 'absolute') {
          hide(node);
        }
      }
      // Also hide any child iframes
      node.querySelectorAll?.('iframe').forEach(hide);
    };

    // Check existing DOM
    document.querySelectorAll('iframe, [class*="badge"], [id*="badge"]').forEach(hide);

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((m) => m.addedNodes.forEach(check));
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              </Stack>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
