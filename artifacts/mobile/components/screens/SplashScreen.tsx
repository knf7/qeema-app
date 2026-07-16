import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  onNext: () => void;
}

const { width } = Dimensions.get('window');

export function SplashScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();

  const logoScale = useSharedValue(0.4);
  const logoOpacity = useSharedValue(0);
  const ringScale = useSharedValue(0.6);
  const ringOpacity = useSharedValue(0);
  const ring2Scale = useSharedValue(0.6);
  const ring2Opacity = useSharedValue(0);
  const nameOpacity = useSharedValue(0);
  const nameTranslateY = useSharedValue(20);
  const taglineOpacity = useSharedValue(0);
  const bottomOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));
  const nameStyle = useAnimatedStyle(() => ({
    opacity: nameOpacity.value,
    transform: [{ translateY: nameTranslateY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));
  const bottomStyle = useAnimatedStyle(() => ({ opacity: bottomOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));

  useEffect(() => {
    // Logo entrance
    logoScale.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.back(1.4)) });
    logoOpacity.value = withTiming(1, { duration: 500 });

    // Glow pulse
    glowOpacity.value = withDelay(300, withRepeat(
      withSequence(
        withTiming(0.6, { duration: 800 }),
        withTiming(0.2, { duration: 800 }),
      ), -1, true
    ));

    // Rings expand out
    ringScale.value = withDelay(200, withTiming(1.5, { duration: 1200, easing: Easing.out(Easing.ease) }));
    ringOpacity.value = withDelay(200, withSequence(
      withTiming(0.4, { duration: 400 }),
      withTiming(0, { duration: 800 }),
    ));
    ring2Scale.value = withDelay(400, withTiming(2.0, { duration: 1400, easing: Easing.out(Easing.ease) }));
    ring2Opacity.value = withDelay(400, withSequence(
      withTiming(0.2, { duration: 400 }),
      withTiming(0, { duration: 900 }),
    ));

    // App name
    nameOpacity.value = withDelay(550, withTiming(1, { duration: 600 }));
    nameTranslateY.value = withDelay(550, withTiming(0, { duration: 600, easing: Easing.out(Easing.ease) }));

    // Tagline
    taglineOpacity.value = withDelay(950, withTiming(1, { duration: 600 }));

    // Bottom badge
    bottomOpacity.value = withDelay(1200, withTiming(1, { duration: 600 }));

    const timer = setTimeout(onNext, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#071810', '#0D2D1F', '#0A3D28']}
      style={[
        styles.container,
        { paddingTop: Platform.OS === 'web' ? 67 : insets.top, paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom },
      ]}
    >
      {/* Background decorative elements */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      <View style={styles.content}>
        {/* Pulsing glow behind logo */}
        <Animated.View style={[styles.glow, glowStyle]} />

        {/* Expanding rings */}
        <Animated.View style={[styles.ring, ringStyle]} />
        <Animated.View style={[styles.ring, ring2Style]} />

        {/* Logo */}
        <Animated.View style={[styles.logoWrapper, logoStyle]}>
          <LinearGradient
            colors={['#F0C040', '#DCA73E', '#C8922A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <Text style={styles.logoLetter}>ق</Text>
          </LinearGradient>
        </Animated.View>

        {/* App name */}
        <Animated.View style={[styles.nameBlock, nameStyle]}>
          <Text style={styles.appName}>قيمة</Text>
          <View style={styles.nameDivider} />
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={taglineStyle}>
          <Text style={styles.tagline}>قوّتك التفاوضية بين يديك</Text>
        </Animated.View>
      </View>

      {/* Bottom */}
      <Animated.View style={[styles.bottomArea, bottomStyle]}>
        <View style={styles.dotRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
        <Text style={styles.bottomText}>خدمات مصرفية مفتوحة · مشفّرة بالكامل</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bgCircle1: {
    position: 'absolute', width: 500, height: 500, borderRadius: 250,
    backgroundColor: 'rgba(0,200,150,0.05)', top: -150, right: -150,
  },
  bgCircle2: {
    position: 'absolute', width: 350, height: 350, borderRadius: 175,
    backgroundColor: 'rgba(220,167,62,0.04)', bottom: -100, left: -100,
  },
  content: { alignItems: 'center' },
  glow: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: '#DCA73E',
    shadowColor: '#DCA73E', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 60, elevation: 0,
  },
  ring: {
    position: 'absolute', width: 150, height: 150, borderRadius: 75,
    borderWidth: 1.5, borderColor: 'rgba(220,167,62,0.5)',
  },
  logoWrapper: {
    width: 120, height: 120, borderRadius: 60,
    shadowColor: '#DCA73E', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5, shadowRadius: 24, elevation: 16,
    marginBottom: 36,
  },
  logoGradient: {
    width: 120, height: 120, borderRadius: 60,
    alignItems: 'center', justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 54, fontFamily: 'Cairo_700Bold', color: '#071810',
    textAlign: 'center', lineHeight: 68,
  },
  nameBlock: { alignItems: 'center', marginBottom: 14 },
  appName: {
    fontSize: 52, fontFamily: 'Cairo_700Bold', color: '#FFFFFF',
    letterSpacing: 6, textAlign: 'center',
  },
  nameDivider: {
    width: 50, height: 2, backgroundColor: '#DCA73E',
    borderRadius: 1, marginTop: 10,
  },
  tagline: {
    fontSize: 15, fontFamily: 'Cairo_400Regular',
    color: 'rgba(255,255,255,0.55)', textAlign: 'center',
    letterSpacing: 0.5, marginTop: 6,
  },
  bottomArea: { position: 'absolute', bottom: 80, alignItems: 'center', gap: 12 },
  dotRow: { flexDirection: 'row', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.2)' },
  dotActive: { backgroundColor: '#DCA73E', width: 20, borderRadius: 3 },
  bottomText: {
    fontSize: 11, fontFamily: 'Cairo_400Regular',
    color: 'rgba(255,255,255,0.3)', textAlign: 'center', letterSpacing: 0.3,
  },
});
