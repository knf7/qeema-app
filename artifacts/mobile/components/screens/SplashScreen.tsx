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

interface Props { onNext: () => void }

const { width } = Dimensions.get('window');

export function SplashScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();

  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const ring1Scale = useSharedValue(0.8);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(0.8);
  const ring2Opacity = useSharedValue(0);
  const nameOpacity = useSharedValue(0);
  const nameY = useSharedValue(16);
  const taglineOpacity = useSharedValue(0);
  const bottomOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0.3);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));
  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));
  const nameStyle = useAnimatedStyle(() => ({
    opacity: nameOpacity.value,
    transform: [{ translateY: nameY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));
  const bottomStyle = useAnimatedStyle(() => ({ opacity: bottomOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));

  useEffect(() => {
    logoScale.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.back(1.3)) });
    logoOpacity.value = withTiming(1, { duration: 500 });

    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 900 }),
        withTiming(0.2, { duration: 900 }),
      ), -1, true
    );

    ring1Scale.value = withDelay(200, withTiming(1.7, { duration: 1200, easing: Easing.out(Easing.ease) }));
    ring1Opacity.value = withDelay(200, withSequence(
      withTiming(0.35, { duration: 350 }),
      withTiming(0, { duration: 850 }),
    ));
    ring2Scale.value = withDelay(450, withTiming(2.3, { duration: 1300, easing: Easing.out(Easing.ease) }));
    ring2Opacity.value = withDelay(450, withSequence(
      withTiming(0.2, { duration: 350 }),
      withTiming(0, { duration: 900 }),
    ));

    nameOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));
    nameY.value = withDelay(600, withTiming(0, { duration: 600, easing: Easing.out(Easing.ease) }));
    taglineOpacity.value = withDelay(1000, withTiming(1, { duration: 600 }));
    bottomOpacity.value = withDelay(1300, withTiming(1, { duration: 600 }));

    const t = setTimeout(onNext, 3200);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={[styles.container, {
      paddingTop: Platform.OS === 'web' ? 67 : insets.top,
      paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
    }]}>
      {/* Subtle background gradient */}
      <LinearGradient
        colors={['#F0FDF4', '#F8FAFC', '#ECFDF5']}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <View style={styles.content}>
        {/* Glow */}
        <Animated.View style={[styles.glow, glowStyle]} />

        {/* Rings */}
        <Animated.View style={[styles.ring, ring1Style]} />
        <Animated.View style={[styles.ring, ring2Style]} />

        {/* Logo */}
        <Animated.View style={[styles.logoWrapper, logoStyle]}>
          <LinearGradient
            colors={['#34D399', '#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGrad}
          >
            <Text style={styles.logoLetter}>ق</Text>
          </LinearGradient>
        </Animated.View>

        {/* Name */}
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
      <Animated.View style={[styles.bottom, bottomStyle]}>
        <View style={styles.trustBadge}>
          <Text style={styles.trustText}>🔒  مشفّر بالكامل · مرخّص من ساما</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFC' },
  blob1: {
    position: 'absolute', width: 400, height: 400, borderRadius: 200,
    backgroundColor: 'rgba(16,185,129,0.07)', top: -120, right: -120,
  },
  blob2: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(245,158,11,0.05)', bottom: -80, left: -80,
  },
  content: { alignItems: 'center' },
  glow: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: '#10B981',
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 60, elevation: 0,
  },
  ring: {
    position: 'absolute', width: 130, height: 130, borderRadius: 65,
    borderWidth: 1.5, borderColor: 'rgba(16,185,129,0.4)',
  },
  logoWrapper: {
    width: 110, height: 110, borderRadius: 55,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3, shadowRadius: 24, elevation: 14,
    marginBottom: 32,
  },
  logoGrad: {
    width: 110, height: 110, borderRadius: 55,
    alignItems: 'center', justifyContent: 'center',
  },
  logoLetter: { fontSize: 50, fontFamily: 'IBMPlexSansArabic_700Bold', color: '#FFFFFF', lineHeight: 64, textAlign: 'center' },
  nameBlock: { alignItems: 'center', marginBottom: 12 },
  appName: { fontSize: 48, fontFamily: 'IBMPlexSansArabic_700Bold', color: '#0F172A', letterSpacing: 4, textAlign: 'center' },
  nameDivider: { width: 44, height: 2.5, backgroundColor: '#10B981', borderRadius: 2, marginTop: 10 },
  tagline: { fontSize: 14, fontFamily: 'Tajawal_400Regular', color: '#64748B', textAlign: 'center', letterSpacing: 0.3, marginTop: 4 },
  bottom: { position: 'absolute', bottom: 60, alignItems: 'center' },
  trustBadge: {
    backgroundColor: 'rgba(16,185,129,0.08)', borderRadius: 24,
    paddingHorizontal: 18, paddingVertical: 9,
    borderWidth: 1, borderColor: 'rgba(16,185,129,0.15)',
  },
  trustText: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#10B981', textAlign: 'center' },
});
