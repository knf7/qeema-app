import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';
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

// Splash gets a slow fade (first boot). All others slide in from the right.
const entering = (s: Screen) =>
  s === 'splash'
    ? FadeIn.duration(700)
    : SlideInRight.springify().damping(24).stiffness(180);

// Old screen: quick fade out (feels like it's being pushed away)
const exiting = FadeOut.duration(180);

export default function QeemaApp() {
  const [screen, setScreen] = useState<Screen>('splash');

  return (
    <Animated.View style={styles.root}>
      {screen === 'splash' && (
        <Animated.View
          key="splash"
          entering={entering('splash')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <SplashScreen onNext={() => setScreen('onboarding')} />
        </Animated.View>
      )}

      {screen === 'onboarding' && (
        <Animated.View
          key="onboarding"
          entering={entering('onboarding')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <OnboardingScreen onNext={() => setScreen('login')} />
        </Animated.View>
      )}

      {screen === 'login' && (
        <Animated.View
          key="login"
          entering={entering('login')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <LoginScreen onNext={() => setScreen('home')} />
        </Animated.View>
      )}

      {screen === 'home' && (
        <Animated.View
          key="home"
          entering={entering('home')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <HomeScreen onNegotiate={() => setScreen('openbanking')} />
        </Animated.View>
      )}

      {screen === 'openbanking' && (
        <Animated.View
          key="openbanking"
          entering={entering('openbanking')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <OpenBankingScreen onNext={() => setScreen('analysis')} />
        </Animated.View>
      )}

      {screen === 'analysis' && (
        <Animated.View
          key="analysis"
          entering={entering('analysis')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <FinancialAnalysisScreen onNext={() => setScreen('preoffer')} />
        </Animated.View>
      )}

      {screen === 'preoffer' && (
        <Animated.View
          key="preoffer"
          entering={entering('preoffer')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <PreOfferScreen onNext={() => setScreen('auction')} />
        </Animated.View>
      )}

      {screen === 'auction' && (
        <Animated.View
          key="auction"
          entering={entering('auction')}
          exiting={exiting}
          style={StyleSheet.absoluteFill}
        >
          <AuctionScreen onNext={() => setScreen('home')} />
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
});
