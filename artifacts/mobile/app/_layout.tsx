import React, { useEffect } from 'react';
import { I18nManager, Platform, View, StyleSheet, Text } from 'react-native';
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

// Force RTL for Arabic app
I18nManager.forceRTL(true);

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

/** Phone frame shown only on web — wraps app in an iPhone 14 Pro mockup */
function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;

  return (
    <View style={pf.bg}>
      {/* Branding label */}
      <View style={pf.brand}>
        <Text style={pf.brandDot}>●</Text>
        <Text style={pf.brandText}>Qeema · قيمة</Text>
      </View>

      {/* Phone shell */}
      <View style={pf.shell}>
        {/* Left buttons */}
        <View style={[pf.sideBtn, pf.volUp]} />
        <View style={[pf.sideBtn, pf.volDown]} />
        {/* Right button */}
        <View style={[pf.sideBtn, pf.power]} />

        {/* Screen */}
        <View style={pf.screen}>
          {/* Status bar row */}
          <View style={pf.statusBar}>
            <Text style={pf.statusTime}>9:41</Text>
            <View style={pf.dynamicIsland} />
            <View style={pf.statusIcons}>
              <Text style={pf.statusIcon}>▌▌▌</Text>
              <Text style={pf.statusIcon}>WiFi</Text>
              <Text style={pf.statusIcon}>⚡</Text>
            </View>
          </View>

          {/* App content */}
          <View style={pf.appContent}>
            {children}
          </View>

          {/* Home indicator */}
          <View style={pf.homeIndicatorRow}>
            <View style={pf.homeIndicator} />
          </View>
        </View>
      </View>

      <Text style={pf.hint}>اسحب للأعلى أو انقر للتفاعل</Text>
    </View>
  );
}

const PHONE_W = 390;
const PHONE_H = 844;
const RADIUS = 52;

const pf = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#080C18',
    alignItems: 'center',
    justifyContent: 'center',
    // subtle radial feel via extra padding
    paddingVertical: 32,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  brandDot: {
    color: '#10B981',
    fontSize: 10,
  },
  brandText: {
    color: '#6B7280',
    fontSize: 13,
    letterSpacing: 1.5,
    fontWeight: '500',
  },
  shell: {
    width: PHONE_W,
    height: PHONE_H,
    borderRadius: RADIUS,
    backgroundColor: '#1A1A1C',
    // outer border
    borderWidth: 1,
    borderColor: '#3A3A3C',
    // glow shadow
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 40,
    elevation: 30,
    overflow: 'visible',
    position: 'relative',
  },
  // Side hardware buttons
  sideBtn: {
    position: 'absolute',
    backgroundColor: '#2C2C2E',
    borderRadius: 3,
  },
  volUp: {
    left: -4,
    top: 120,
    width: 4,
    height: 36,
  },
  volDown: {
    left: -4,
    top: 168,
    width: 4,
    height: 36,
  },
  power: {
    right: -4,
    top: 140,
    width: 4,
    height: 64,
  },
  screen: {
    flex: 1,
    borderRadius: RADIUS - 1,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
  },
  statusBar: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    backgroundColor: '#F8FAFC',
  },
  statusTime: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    width: 48,
  },
  dynamicIsland: {
    width: 120,
    height: 34,
    borderRadius: 20,
    backgroundColor: '#0F172A',
  },
  statusIcons: {
    flexDirection: 'row',
    gap: 4,
    width: 48,
    justifyContent: 'flex-end',
  },
  statusIcon: {
    fontSize: 9,
    color: '#0F172A',
    fontWeight: '700',
  },
  appContent: {
    flex: 1,
  },
  homeIndicatorRow: {
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  homeIndicator: {
    width: 130,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#0F172A',
    opacity: 0.2,
  },
  hint: {
    marginTop: 20,
    color: '#374151',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});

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
              <PhoneFrame>
                <RootLayoutNav />
              </PhoneFrame>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
