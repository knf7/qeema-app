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

/** Realistic iPhone 15 Pro frame — web only */
function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;

  return (
    <View style={pf.page}>
      {/* ── Outer phone body ───────────────────────────── */}
      <View style={pf.body}>

        {/* ── Left rail buttons ── */}
        {/* Silent switch */}
        <View style={[pf.btn, pf.silentSwitch]} />
        {/* Volume up */}
        <View style={[pf.btn, pf.volUp]} />
        {/* Volume down */}
        <View style={[pf.btn, pf.volDown]} />
        {/* Right power button */}
        <View style={[pf.btn, pf.power]} />

        {/* ── Inner screen area ── */}
        <View style={pf.screenWrap}>

          {/* Top bezel + camera module */}
          <View style={pf.topBezel}>
            <View style={pf.cameraModule}>
              <View style={pf.cameraLens} />
            </View>
          </View>

          {/* Screen glass */}
          <View style={pf.screen}>

            {/* Status bar */}
            <View style={pf.statusBar}>
              <Text style={pf.statusTime}>9:41</Text>
              {/* Dynamic Island */}
              <View style={pf.dynamicIsland}>
                <View style={pf.diCamera} />
              </View>
              <View style={pf.statusRight}>
                {/* Signal bars */}
                <View style={pf.signalWrap}>
                  {[10, 13, 16, 19].map((h, i) => (
                    <View key={i} style={[pf.signalBar, { height: h }]} />
                  ))}
                </View>
                <Text style={pf.wifiText}>WiFi</Text>
                {/* Battery */}
                <View style={pf.batteryWrap}>
                  <View style={pf.batteryBody}>
                    <View style={pf.batteryFill} />
                  </View>
                  <View style={pf.batteryTip} />
                </View>
              </View>
            </View>

            {/* App content */}
            <View style={pf.appContent}>{children}</View>

            {/* Home indicator */}
            <View style={pf.homeRow}>
              <View style={pf.homeBar} />
            </View>
          </View>

          {/* Bottom bezel */}
          <View style={pf.bottomBezel} />
        </View>
      </View>
    </View>
  );
}

const W  = 375;   // screen width
const H  = 812;   // screen height
const BR = 50;    // screen corner radius
// phone body is slightly larger (bezel around screen)
const BW = W + 22;
const BH = H + 28;
const BBR = 56;

const pf = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#1C1C20',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ── Phone outer body ── */
  body: {
    width: BW,
    height: BH,
    borderRadius: BBR,
    backgroundColor: '#1E1E22',
    // metallic edge: outer ring is a tiny bit lighter
    borderWidth: 1.5,
    borderColor: '#3C3C42',
    // realistic drop shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.75,
    shadowRadius: 48,
    overflow: 'visible',
    position: 'relative',
  },

  /* ── Side hardware buttons ── */
  btn: {
    position: 'absolute',
    borderRadius: 3,
    // inset shadow to look raised
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.6,
    shadowRadius: 2,
  },
  silentSwitch: {
    left: -4,
    top: 110,
    width: 4,
    height: 24,
    backgroundColor: '#2A2A2E',
  },
  volUp: {
    left: -4,
    top: 150,
    width: 4,
    height: 52,
    backgroundColor: '#2A2A2E',
  },
  volDown: {
    left: -4,
    top: 214,
    width: 4,
    height: 52,
    backgroundColor: '#2A2A2E',
  },
  power: {
    right: -4,
    top: 160,
    width: 4,
    height: 80,
    backgroundColor: '#2A2A2E',
  },

  /* ── Screen wrapper (adds top + bottom bezel) ── */
  screenWrap: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderRadius: BBR - 6,
    overflow: 'hidden',
    backgroundColor: '#000',
  },

  /* Top bezel with camera */
  topBezel: {
    height: 14,
    backgroundColor: '#1E1E22',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  cameraModule: {
    width: 126,
    height: 34,
    borderRadius: 20,
    backgroundColor: '#0A0A0C',
    borderWidth: 1,
    borderColor: '#2A2A2F',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    // sits straddling the top bezel and screen
    marginBottom: -17,
    zIndex: 10,
    // shadow for the raised look
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  cameraLens: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1A2535',
    borderWidth: 1.5,
    borderColor: '#243040',
  },

  /* Bottom bezel */
  bottomBezel: {
    height: 10,
    backgroundColor: '#1E1E22',
  },

  /* Glass screen */
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },

  /* ── Status bar ── */
  statusBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    backgroundColor: '#F8FAFC',
    paddingTop: 14,  // push below camera module
  },
  statusTime: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    width: 44,
    letterSpacing: -0.3,
  },
  dynamicIsland: {
    width: 118,
    height: 33,
    borderRadius: 20,
    backgroundColor: '#0A0A0C',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  diCamera: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1A2535',
    borderWidth: 1,
    borderColor: '#243040',
  },
  statusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: 44,
    justifyContent: 'flex-end',
  },
  signalWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1.5,
    height: 12,
  },
  signalBar: {
    width: 3,
    borderRadius: 1,
    backgroundColor: '#0F172A',
  },
  wifiText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F172A',
  },
  batteryWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  batteryBody: {
    width: 20,
    height: 10,
    borderRadius: 2.5,
    borderWidth: 1,
    borderColor: '#0F172A',
    padding: 1.5,
    justifyContent: 'center',
  },
  batteryFill: {
    flex: 1,
    backgroundColor: '#10B981',
    borderRadius: 1,
  },
  batteryTip: {
    width: 2,
    height: 5,
    backgroundColor: '#0F172A',
    borderRadius: 1,
  },

  appContent: { flex: 1 },

  homeRow: {
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  homeBar: {
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#0F172A',
    opacity: 0.18,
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
