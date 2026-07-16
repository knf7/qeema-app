import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
} from 'react-native';
import Animated, {
  FadeIn, useSharedValue, useAnimatedStyle,
  withTiming, withRepeat, withSequence, withDelay, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

type AuthState = 'idle' | 'scanning' | 'success';

export function LoginScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [authState, setAuthState] = useState<AuthState>('idle');

  // Ring animations for Face ID
  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0.5);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0.3);
  const ring3Scale = useSharedValue(1);
  const ring3Opacity = useSharedValue(0.15);

  const faceIconScale = useSharedValue(1);
  const faceIconOpacity = useSharedValue(1);
  const checkScale = useSharedValue(0);
  const checkOpacity = useSharedValue(0);
  const successGlow = useSharedValue(0);
  const cardOpacity = useSharedValue(0);
  const cardTranslate = useSharedValue(30);

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));
  const ring3Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring3Scale.value }],
    opacity: ring3Opacity.value,
  }));
  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ scale: faceIconScale.value }],
    opacity: faceIconOpacity.value,
  }));
  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkOpacity.value,
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: successGlow.value }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslate.value }],
  }));

  useEffect(() => {
    cardOpacity.value = withTiming(1, { duration: 600 });
    cardTranslate.value = withTiming(0, { duration: 600, easing: Easing.out(Easing.ease) });
  }, []);

  const startScan = () => {
    if (authState !== 'idle') return;
    setAuthState('scanning');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Pulse rings
    ring1Scale.value = withRepeat(
      withSequence(withTiming(1.15, { duration: 700 }), withTiming(1, { duration: 700 })),
      4, true
    );
    ring1Opacity.value = withRepeat(
      withSequence(withTiming(0.9, { duration: 700 }), withTiming(0.4, { duration: 700 })),
      4, true
    );
    ring2Scale.value = withRepeat(
      withSequence(withTiming(1.2, { duration: 800 }), withTiming(1, { duration: 800 })),
      3, true
    );
    ring2Opacity.value = withRepeat(
      withSequence(withTiming(0.6, { duration: 800 }), withTiming(0.2, { duration: 800 })),
      3, true
    );
    ring3Scale.value = withRepeat(
      withSequence(withTiming(1.25, { duration: 900 }), withTiming(1, { duration: 900 })),
      2, true
    );

    // After scanning → success
    setTimeout(() => {
      setAuthState('success');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      faceIconOpacity.value = withTiming(0, { duration: 300 });
      faceIconScale.value = withTiming(0.5, { duration: 300 });
      checkScale.value = withDelay(200, withTiming(1, { duration: 400, easing: Easing.out(Easing.back(1.5)) }));
      checkOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));
      successGlow.value = withDelay(200, withRepeat(
        withSequence(withTiming(0.8, { duration: 600 }), withTiming(0.3, { duration: 600 })),
        -1, true
      ));
      ring1Scale.value = withDelay(200, withTiming(1.0, { duration: 300 }));
      ring1Opacity.value = withDelay(200, withTiming(0.3, { duration: 300 }));

      setTimeout(() => onNext(), 1400);
    }, 2200);
  };

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[
        styles.container,
        {
          paddingTop: Platform.OS === 'web' ? 67 : insets.top,
          paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
        },
      ]}
    >
      {/* Background pattern */}
      <View style={styles.bgPattern}>
        <LinearGradient
          colors={['#E0F5ED', '#F5FAF7']}
          style={styles.bgGradient}
        />
      </View>

      <View style={styles.topSection}>
        {/* Logo */}
        <View style={styles.logoWrapper}>
          <LinearGradient colors={['#F0C040', '#DCA73E']} style={styles.logoGrad}>
            <Text style={styles.logoLetter}>ق</Text>
          </LinearGradient>
        </View>

        <Text style={styles.title}>أهلاً بك في قيمة</Text>
        <Text style={styles.subtitle}>سجّل دخولك بهويتك الوطنية الرقمية لضمان أعلى مستويات الأمان</Text>
      </View>

      {/* Auth card */}
      <Animated.View style={[styles.authCard, cardStyle]}>
        {/* Rings */}
        <View style={styles.ringsContainer}>
          <Animated.View style={[styles.ring, styles.ring3, ring3Style]} />
          <Animated.View style={[styles.ring, styles.ring2, ring2Style]} />
          <Animated.View style={[styles.ring, styles.ring1, ring1Style]} />

          {/* Success glow */}
          <Animated.View style={[styles.successGlow, glowStyle]} />

          {/* Face icon */}
          <Animated.View style={[styles.faceIconWrapper, faceStyle]}>
            <Feather
              name={authState === 'scanning' ? 'cpu' : 'user'}
              size={44}
              color={authState === 'scanning' ? '#00C896' : '#0D1F17'}
            />
          </Animated.View>

          {/* Check icon */}
          <Animated.View style={[styles.checkWrapper, checkStyle]}>
            <LinearGradient colors={['#00D4A4', '#00C896']} style={styles.checkGrad}>
              <Feather name="check" size={36} color="#fff" />
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Status text */}
        <Text style={styles.statusText}>
          {authState === 'idle' && 'اضغط لمسح بصمة الوجه'}
          {authState === 'scanning' && 'جارٍ التحقق من هويتك…'}
          {authState === 'success' && 'تم التحقق بنجاح ✓'}
        </Text>
        <Text style={styles.statusSub}>
          {authState === 'success' ? 'مرحباً بك، جاري التحضير…' : 'نفاذ · المصادقة البيومترية'}
        </Text>
      </Animated.View>

      {/* CTA */}
      <View style={styles.ctaArea}>
        <TouchableOpacity
          onPress={startScan}
          activeOpacity={authState !== 'idle' ? 1 : 0.85}
          disabled={authState !== 'idle'}
          style={styles.nafathBtn}
        >
          <LinearGradient
            colors={authState === 'success' ? ['#00D4A4', '#00C896'] : ['#0D2D1F', '#0D3D28']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.nafathGrad}
          >
            <Feather
              name={authState === 'success' ? 'check-circle' : 'shield'}
              size={22}
              color={authState === 'success' ? '#fff' : '#00C896'}
            />
            <Text style={styles.nafathText}>
              {authState === 'idle' ? 'تسجيل الدخول عبر نفاذ' : authState === 'scanning' ? 'جارٍ التحقق…' : 'تم الدخول'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Trust badges */}
        <View style={styles.badgesRow}>
          {['مشفّر 256-bit', 'معتمد SAMA', 'نفاذ الرسمي'].map((badge) => (
            <View key={badge} style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5FAF7' },
  bgPattern: { position: 'absolute', top: 0, left: 0, right: 0, height: 300 },
  bgGradient: { flex: 1 },
  topSection: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 32 },
  logoWrapper: {
    width: 64, height: 64, borderRadius: 32,
    shadowColor: '#DCA73E', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8, marginBottom: 24,
  },
  logoGrad: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
  },
  logoLetter: { fontFamily: 'Cairo_700Bold', fontSize: 30, color: '#0D2D1F', lineHeight: 40 },
  title: {
    fontFamily: 'Cairo_700Bold', fontSize: 28, color: '#0D1F17',
    textAlign: 'center', marginBottom: 10,
  },
  subtitle: {
    fontFamily: 'Cairo_400Regular', fontSize: 14, color: '#6B9E87',
    textAlign: 'center', lineHeight: 24,
  },
  authCard: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 24, marginTop: 24,
    backgroundColor: '#FFFFFF', borderRadius: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 20, elevation: 4,
  },
  ringsContainer: { width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  ring: {
    position: 'absolute', borderRadius: 100,
    borderWidth: 1.5, borderColor: '#D4EDE2',
  },
  ring1: { width: 120, height: 120, borderColor: 'rgba(0,200,150,0.3)' },
  ring2: { width: 150, height: 150, borderColor: 'rgba(0,200,150,0.15)' },
  ring3: { width: 180, height: 180, borderColor: 'rgba(0,200,150,0.08)' },
  successGlow: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#00C896',
    shadowColor: '#00C896', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 40,
  },
  faceIconWrapper: {
    position: 'absolute', width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#F5FAF7', alignItems: 'center', justifyContent: 'center',
  },
  checkWrapper: { position: 'absolute', width: 90, height: 90, borderRadius: 45 },
  checkGrad: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: 'center', justifyContent: 'center',
  },
  statusText: {
    fontFamily: 'Cairo_600SemiBold', fontSize: 18, color: '#0D1F17',
    textAlign: 'center', marginBottom: 6,
  },
  statusSub: {
    fontFamily: 'Cairo_400Regular', fontSize: 13, color: '#6B9E87',
    textAlign: 'center',
  },
  ctaArea: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 16, gap: 16 },
  nafathBtn: {
    borderRadius: 18,
    shadowColor: '#0D2D1F', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2, shadowRadius: 16, elevation: 8,
  },
  nafathGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, borderRadius: 18, gap: 12,
  },
  nafathText: { fontFamily: 'Cairo_700Bold', fontSize: 18, color: '#FFFFFF' },
  badgesRow: { flexDirection: 'row-reverse', justifyContent: 'center', gap: 8 },
  badge: {
    backgroundColor: '#E0F5ED', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  badgeText: { fontFamily: 'Cairo_400Regular', fontSize: 11, color: '#00A87A' },
});
