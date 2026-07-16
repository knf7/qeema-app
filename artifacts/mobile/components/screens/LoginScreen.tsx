import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
} from 'react-native';
import Animated, {
  FadeIn, useSharedValue, useAnimatedStyle,
  withTiming, withSequence, withRepeat, withDelay, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

export function LoginScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [dots, setDots] = useState([false, false, false, false]);

  const ring1 = useSharedValue(1);
  const ring2 = useSharedValue(1);
  const ring3 = useSharedValue(1);
  const faceScale = useSharedValue(1);
  const checkOpacity = useSharedValue(0);
  const cardOpacity = useSharedValue(0);

  const r1Style = useAnimatedStyle(() => ({ transform: [{ scale: ring1.value }], opacity: 2 - ring1.value }));
  const r2Style = useAnimatedStyle(() => ({ transform: [{ scale: ring2.value }], opacity: 2 - ring2.value }));
  const r3Style = useAnimatedStyle(() => ({ transform: [{ scale: ring3.value }], opacity: 2 - ring3.value }));
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ scale: faceScale.value }] }));
  const checkStyle = useAnimatedStyle(() => ({ opacity: checkOpacity.value }));
  const cardStyle = useAnimatedStyle(() => ({ opacity: cardOpacity.value }));

  useEffect(() => {
    cardOpacity.value = withTiming(1, { duration: 500 });
  }, []);

  const startScan = () => {
    setPhase('scanning');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Pulsing rings
    const ringAnim = (sv: typeof ring1, delay: number) => {
      sv.value = withDelay(delay, withRepeat(
        withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1.8, { duration: 1000, easing: Easing.out(Easing.ease) }),
        ), 4, false
      ));
    };
    ringAnim(ring1, 0);
    ringAnim(ring2, 300);
    ringAnim(ring3, 600);

    faceScale.value = withRepeat(
      withSequence(withTiming(1.05, { duration: 400 }), withTiming(1, { duration: 400 })),
      4, true
    );

    // Fill digits progressively
    let count = 0;
    const iv = setInterval(() => {
      count++;
      setDots((prev) => prev.map((_, i) => i < count));
      if (count >= 4) {
        clearInterval(iv);
        setTimeout(() => {
          setPhase('done');
          checkOpacity.value = withTiming(1, { duration: 400 });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setTimeout(onNext, 1200);
        }, 400);
      }
    }, 350);
  };

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.container, {
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
      }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.nafathBadge}>
          <Text style={styles.nafathBadgeText}>🇸🇦  النفاذ الوطني</Text>
        </View>
        <Text style={styles.headerTitle}>تسجيل الدخول الآمن</Text>
        <Text style={styles.headerSub}>اعتمد هويتك عبر النفاذ الوطني للمتابعة</Text>
      </View>

      {/* Card */}
      <Animated.View style={[styles.card, cardStyle]}>
        {/* Face ID ring area */}
        <View style={styles.faceArea}>
          <Animated.View style={[styles.ringOuter, r3Style]} />
          <Animated.View style={[styles.ringMid, r2Style]} />
          <Animated.View style={[styles.ringInner, r1Style]} />

          <Animated.View style={[styles.faceCircle, faceStyle]}>
            <LinearGradient
              colors={phase === 'done' ? ['#34D399', '#10B981'] : ['#F1F5F9', '#E2E8F0']}
              style={styles.faceGrad}
            >
              {phase === 'done' ? (
                <Animated.View style={checkStyle}>
                  <Feather name="check" size={40} color="#fff" />
                </Animated.View>
              ) : (
                <Feather name="cpu" size={38} color={phase === 'scanning' ? '#10B981' : '#94A3B8'} />
              )}
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Label */}
        <Text style={styles.faceLabel}>
          {phase === 'idle' ? 'انظر إلى الكاميرا' : phase === 'scanning' ? 'جارٍ التحقق...' : 'تم التحقق ✓'}
        </Text>

        {/* 4-digit dots */}
        <View style={styles.dotsRow}>
          {dots.map((filled, i) => (
            <View
              key={i}
              style={[
                styles.digitDot,
                filled && { backgroundColor: '#10B981', borderColor: '#10B981' },
              ]}
            />
          ))}
        </View>

        <Text style={styles.pinLabel}>رمز التحقق</Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Security badges */}
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Feather name="shield" size={13} color="#10B981" />
            <Text style={styles.badgeText}>تشفير 256-بت</Text>
          </View>
          <View style={styles.badge}>
            <Feather name="lock" size={13} color="#10B981" />
            <Text style={styles.badgeText}>بروتوكول OAuth 2.0</Text>
          </View>
        </View>
      </Animated.View>

      {/* CTA */}
      <View style={styles.bottom}>
        {phase === 'idle' && (
          <TouchableOpacity onPress={startScan} activeOpacity={0.85} style={styles.btn}>
            <LinearGradient
              colors={['#34D399', '#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGrad}
            >
              <Feather name="cpu" size={18} color="#fff" />
              <Text style={styles.btnText}>تسجيل الدخول بـ Face ID</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <Text style={styles.legal}>
          بالمتابعة توافق على شروط الخدمة وسياسة الخصوصية
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 20, alignItems: 'center', gap: 10 },
  nafathBadge: {
    backgroundColor: '#EFF6FF', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: '#BFDBFE',
  },
  nafathBadgeText: { fontFamily: 'Tajawal_700Bold', fontSize: 13, color: '#1D4ED8' },
  headerTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 26, color: '#0F172A', textAlign: 'center' },
  headerSub: { fontFamily: 'Tajawal_400Regular', fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22 },
  card: {
    marginHorizontal: 20, borderRadius: 24,
    backgroundColor: '#FFFFFF', padding: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06, shadowRadius: 20, elevation: 6,
    alignItems: 'center', gap: 16,
  },
  faceArea: { width: 160, height: 160, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  ringOuter: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)',
  },
  ringMid: {
    position: 'absolute', width: 130, height: 130, borderRadius: 65,
    borderWidth: 1.5, borderColor: 'rgba(16,185,129,0.3)',
  },
  ringInner: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    borderWidth: 2, borderColor: 'rgba(16,185,129,0.4)',
  },
  faceCircle: {
    width: 80, height: 80, borderRadius: 40,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, shadowRadius: 16, elevation: 8,
  },
  faceGrad: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  faceLabel: { fontFamily: 'Tajawal_700Bold', fontSize: 15, color: '#0F172A', textAlign: 'center' },
  dotsRow: { flexDirection: 'row-reverse', gap: 16 },
  digitDot: {
    width: 18, height: 18, borderRadius: 9,
    borderWidth: 2, borderColor: '#CBD5E1', backgroundColor: 'transparent',
  },
  pinLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8', textAlign: 'center' },
  divider: { width: '100%', height: 1, backgroundColor: '#F1F5F9' },
  badgeRow: { flexDirection: 'row-reverse', gap: 14, justifyContent: 'center', flexWrap: 'wrap' },
  badge: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
    backgroundColor: '#F0FDF4', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  badgeText: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#10B981' },
  bottom: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: 12, gap: 14 },
  btn: {
    borderRadius: 16,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 14, elevation: 6,
  },
  btnGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 17, borderRadius: 16, gap: 10,
  },
  btnText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 17, color: '#fff' },
  legal: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8', textAlign: 'center' },
});
