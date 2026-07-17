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

/** iPhone 15 Pro frame — web only. Clean single-layer layout, no overlap. */
function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;

  return (
    <View style={pf.page}>
      {/*
        Two-layer approach:
        1. outerShell — overflow:visible so side buttons can protrude
        2. innerScreen — overflow:hidden clips the app content to the rounded rect
        Both sit at the same position; innerScreen is inset 10px on every side.
      */}
      <View style={pf.outerShell}>

        {/* ── Side buttons (absolute, protrude outside the shell) ── */}
        <View style={[pf.sideBtn, pf.silent]} />
        <View style={[pf.sideBtn, pf.volUp]} />
        <View style={[pf.sideBtn, pf.volDown]} />
        <View style={[pf.sideBtn, pf.power]} />

        {/* ── Screen glass (clipped) ── */}
        <View style={pf.innerScreen}>

          {/* Status bar */}
          <View style={pf.statusBar}>
            <Text style={pf.time}>9:41</Text>

            {/* Dynamic Island — only thing at the top center */}
            <View style={pf.island}>
              <View style={pf.islandCamera} />
            </View>

            <View style={pf.statusRight}>
              <View style={pf.signal}>
                {[8, 11, 14, 17].map((h, i) => (
                  <View key={i} style={[pf.bar, { height: h }]} />
                ))}
              </View>
              <Text style={pf.wifiLabel}>WiFi</Text>
              <View style={pf.battery}>
                <View style={pf.batteryShell}>
                  <View style={pf.batteryCharge} />
                </View>
                <View style={pf.batteryNub} />
              </View>
            </View>
          </View>

          {/* App */}
          <View style={pf.app}>{children}</View>

          {/* Home indicator */}
          <View style={pf.homeRow}>
            <View style={pf.homeBar} />
          </View>
        </View>
      </View>
    </View>
  );
}

const SHELL_W  = 393;
const SHELL_H  = 852;
const SHELL_R  = 54;
const INSET    = 10;
const SCREEN_R = SHELL_R - INSET;

const pf = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#18181C',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Dark titanium shell — overflow visible so buttons can stick out */
  outerShell: {
    width: SHELL_W,
    height: SHELL_H,
    borderRadius: SHELL_R,
    backgroundColor: '#1E1E24',
    borderWidth: 1.5,
    borderColor: '#38383F',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 28 },
    shadowOpacity: 0.8,
    shadowRadius: 52,
    overflow: 'visible',
  },

  /* Side hardware buttons */
  sideBtn: {
    position: 'absolute',
    backgroundColor: '#28282E',
    borderRadius: 3,
  },
  silent: { left: -4, top: 116, width: 4, height: 28 },
  volUp:  { left: -4, top: 160, width: 4, height: 56 },
  volDown:{ left: -4, top: 228, width: 4, height: 56 },
  power:  { right: -4, top: 168, width: 4, height: 84 },

  /* Glass screen — inset inside shell, clips everything */
  innerScreen: {
    position: 'absolute',
    top: INSET,
    left: INSET,
    right: INSET,
    bottom: INSET,
    borderRadius: SCREEN_R,
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },

  /* Status bar row */
  statusBar: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  time: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    width: 46,
    letterSpacing: -0.3,
  },

  /* Dynamic Island */
  island: {
    width: 120,
    height: 34,
    borderRadius: 20,
    backgroundColor: '#0A0A0C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  islandCamera: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1C2D42',
    borderWidth: 1,
    borderColor: '#2A3F58',
  },

  /* Right status icons */
  statusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: 46,
    justifyContent: 'flex-end',
  },
  signal: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 14,
  },
  bar: {
    width: 3,
    borderRadius: 1,
    backgroundColor: '#0F172A',
  },
  wifiLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0F172A',
  },
  battery: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  batteryShell: {
    width: 22,
    height: 11,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#0F172A',
    padding: 2,
    justifyContent: 'center',
  },
  batteryCharge: {
    flex: 1,
    backgroundColor: '#10B981',
    borderRadius: 1,
  },
  batteryNub: {
    width: 2,
    height: 5,
    backgroundColor: '#0F172A',
    borderRadius: 1,
    opacity: 0.6,
  },

  app: { flex: 1 },

  homeRow: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeBar: {
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#0F172A',
    opacity: 0.15,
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
