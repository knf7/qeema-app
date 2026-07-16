import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SplashScreen } from '@/components/screens/SplashScreen';
import { OnboardingScreen } from '@/components/screens/OnboardingScreen';
import { LoginScreen } from '@/components/screens/LoginScreen';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { OpenBankingScreen } from '@/components/screens/OpenBankingScreen';
import { FinancialAnalysisScreen } from '@/components/screens/FinancialAnalysisScreen';
import { PreOfferScreen } from '@/components/screens/PreOfferScreen';
import { AuctionScreen } from '@/components/screens/AuctionScreen';

type Screen =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'openbanking'
  | 'analysis'
  | 'preoffer'
  | 'auction';

export default function QeemaApp() {
  const [screen, setScreen] = useState<Screen>('splash');

  return (
    <View style={styles.container}>
      {screen === 'splash' && (
        <SplashScreen onNext={() => setScreen('onboarding')} />
      )}
      {screen === 'onboarding' && (
        <OnboardingScreen onNext={() => setScreen('login')} />
      )}
      {screen === 'login' && (
        <LoginScreen onNext={() => setScreen('home')} />
      )}
      {screen === 'home' && (
        <HomeScreen onNegotiate={() => setScreen('openbanking')} />
      )}
      {screen === 'openbanking' && (
        <OpenBankingScreen onNext={() => setScreen('analysis')} />
      )}
      {screen === 'analysis' && (
        <FinancialAnalysisScreen onNext={() => setScreen('preoffer')} />
      )}
      {screen === 'preoffer' && (
        <PreOfferScreen onNext={() => setScreen('auction')} />
      )}
      {screen === 'auction' && (
        <AuctionScreen onNext={() => setScreen('home')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
});
