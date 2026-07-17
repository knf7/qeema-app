import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SplashScreen } from '@/components/screens/SplashScreen';
import { OnboardingScreen } from '@/components/screens/OnboardingScreen';
import { LoginScreen } from '@/components/screens/LoginScreen';
import { HomeScreen, type Offer } from '@/components/screens/HomeScreen';
import { OpenBankingScreen } from '@/components/screens/OpenBankingScreen';
import { FinancialAnalysisScreen } from '@/components/screens/FinancialAnalysisScreen';
import { PreOfferScreen } from '@/components/screens/PreOfferScreen';
import { AuctionScreen } from '@/components/screens/AuctionScreen';
import { LoanRequestScreen } from '@/components/screens/LoanRequestScreen';
import { OffersHistoryScreen } from '@/components/screens/OffersHistoryScreen';
import { OfferDetailScreen } from '@/components/screens/OfferDetailScreen';

type Screen =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'openbanking'
  | 'analysis'
  | 'preoffer'
  | 'auction'
  | 'loanrequest'
  | 'offershistory'
  | 'offerdetail';

export default function QeemaApp() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  const openOffer = (offer: Offer) => {
    setSelectedOffer(offer);
    setScreen('offerdetail');
  };

  return (
    <View style={styles.root}>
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
        <HomeScreen
          onNegotiate={() => setScreen('openbanking')}
          onLoanRequest={() => setScreen('loanrequest')}
          onFinancialAnalysis={() => setScreen('analysis')}
          onOffersHistory={() => setScreen('offershistory')}
          onOfferDetail={openOffer}
        />
      )}
      {screen === 'openbanking' && (
        <OpenBankingScreen onNext={() => setScreen('analysis')} onBack={() => setScreen('home')} />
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
      {screen === 'loanrequest' && (
        <LoanRequestScreen
          onBack={() => setScreen('home')}
          onNegotiate={() => setScreen('openbanking')}
        />
      )}
      {screen === 'offershistory' && (
        <OffersHistoryScreen
          onBack={() => setScreen('home')}
          onOfferDetail={openOffer}
        />
      )}
      {screen === 'offerdetail' && selectedOffer && (
        <OfferDetailScreen
          offer={selectedOffer}
          onBack={() => setScreen('home')}
          onAccept={() => setScreen('home')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
});
