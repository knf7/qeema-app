import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Platform,
} from 'react-native';
import Animated, {
  FadeIn, FadeOut, useSharedValue, useAnimatedStyle,
  withTiming, withRepeat, withSequence, withDelay, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

interface Props { onNext: () => void }

const ANALYSIS_STEPS = [
  { label: 'جارٍ تحليل الراتب الشهري...', icon: 'trending-up' as const },
  { label: 'التحقق من الالتزامات الحالية...', icon: 'credit-card' as const },
  { label: 'تقييم نسبة الملاءة المالية...', icon: 'pie-chart' as const },
  { label: 'احتساب الحدّ الأقصى للقرض...', icon: 'activity' as const },
];

export function FinancialAnalysisScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [scoreVisible, setScoreVisible] = useState(false);
  const [score, setScore] = useState(0);

  const spinAnim = useSharedValue(0);
  const scoreScale = useSharedValue(0.6);
  const scoreOpacity = useSharedValue(0);
  const progressWidth = useSharedValue(0);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinAnim.value * 360}deg` }],
  }));
  const scoreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scoreScale.value }],
    opacity: scoreOpacity.value,
  }));

  useEffect(() => {
    // Spin loader
    spinAnim.value = withRepeat(
      withTiming(1, { duration: 1000, easing: Easing.linear }),
      -1
    );

    // Advance through steps
    let idx = 0;
    const advance = () => {
      idx++;
      if (idx < ANALYSIS_STEPS.length) {
        setStepIdx(idx);
        progressWidth.value = withTiming((idx + 1) / ANALYSIS_STEPS.length, { duration: 600 });
        setTimeout(advance, 800);
      } else {
        // Done — show score
        setTimeout(() => {
          setDone(true);
          setScoreVisible(true);
          scoreOpacity.value = withTiming(1, { duration: 600 });
          scoreScale.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.3)) });
          // Animate score counter
          let n = 0;
          const scoreIv = setInterval(() => {
            n += 12;
            if (n >= 785) {
              setScore(785);
              clearInterval(scoreIv);
              // Advance after brief pause
              setTimeout(onNext, 2000);
            } else {
              setScore(n);
            }
          }, 30);
        }, 500);
      }
    };

    progressWidth.value = withTiming(1 / ANALYSIS_STEPS.length, { duration: 600 });
    setTimeout(advance, 800);
  }, []);

  const currentStep = ANALYSIS_STEPS[stepIdx];

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.container, {
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
      }]}
    >
      <View style={styles.inner}>
        {!done ? (
          <Animated.View entering={FadeIn} style={styles.scanBlock}>
            {/* Spinner */}
            <View style={styles.spinnerOuter}>
              <Animated.View style={[styles.spinnerArc, spinStyle]} />
              <View style={styles.spinnerCenter}>
                <Feather name={currentStep.icon} size={28} color="#10B981" />
              </View>
            </View>

            <Text style={styles.scanTitle}>جارٍ تحليل ملاءتك المالية</Text>
            <Text style={styles.scanTitle2}>عبر المصرفية المفتوحة بأمان...</Text>

            {/* Current step */}
            <View style={styles.stepChip}>
              <View style={styles.stepDot} />
              <Text style={styles.stepText}>{currentStep.label}</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: `${(stepIdx + 1) / ANALYSIS_STEPS.length * 100}%` as any,
                  },
                ]}
              />
            </View>

            {/* Steps done */}
            <View style={styles.stepsList}>
              {ANALYSIS_STEPS.map((step, i) => (
                <View key={i} style={styles.stepRow}>
                  <Feather
                    name={i <= stepIdx ? 'check-circle' : 'circle'}
                    size={14}
                    color={i <= stepIdx ? '#10B981' : '#CBD5E1'}
                  />
                  <Text style={[
                    styles.stepRowText,
                    i <= stepIdx && styles.stepRowTextDone,
                  ]}>{step.label.replace('...', '')}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        ) : (
          <Animated.View style={[styles.resultBlock, scoreStyle]}>
            {/* Credit score */}
            <View style={styles.scoreCircleOuter}>
              <LinearGradient
                colors={['#34D399', '#10B981']}
                style={styles.scoreCircle}
              >
                <Text style={styles.scoreNumber}>{score}</Text>
                <Text style={styles.scoreLabel}>التقييم الائتماني</Text>
              </LinearGradient>
            </View>

            <Text style={styles.resultTitle}>ملاءة ممتازة! 🎉</Text>
            <Text style={styles.resultSub}>أنت مؤهّل للحصول على قرض شخصي</Text>

            {/* Eligibility pills */}
            <View style={styles.pillsRow}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>حتى ٢٠٠,٠٠٠ ر.س</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>حتى ٦٠ شهراً</Text>
              </View>
            </View>

            <View style={styles.trustRow}>
              <Feather name="shield" size={14} color="#10B981" />
              <Text style={styles.trustText}>التحليل مشفّر ولن يُشارَك دون إذنك</Text>
            </View>
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  inner: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },

  // Scanning
  scanBlock: { alignItems: 'center', width: '100%', gap: 18 },
  spinnerOuter: {
    width: 110, height: 110, borderRadius: 55,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  spinnerArc: {
    position: 'absolute', width: 110, height: 110, borderRadius: 55,
    borderWidth: 3, borderColor: 'transparent',
    borderTopColor: '#10B981', borderRightColor: '#34D399',
  },
  spinnerCenter: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0',
    alignItems: 'center', justifyContent: 'center',
  },
  scanTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 20, color: '#0F172A', textAlign: 'center' },
  scanTitle2: { fontFamily: 'Tajawal_400Regular', fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: -10 },
  stepChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: '#F0FDF4', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
  stepText: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#059669' },
  progressTrack: {
    width: '100%', height: 5, backgroundColor: '#E2E8F0',
    borderRadius: 3, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 3 },
  stepsList: { width: '100%', gap: 8, marginTop: 4 },
  stepRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  stepRowText: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#94A3B8' },
  stepRowTextDone: { color: '#0F172A' },

  // Result
  resultBlock: { alignItems: 'center', gap: 16 },
  scoreCircleOuter: {
    width: 160, height: 160, borderRadius: 80,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25, shadowRadius: 24, elevation: 12,
    marginBottom: 8,
  },
  scoreCircle: { width: 160, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center', gap: 4 },
  scoreNumber: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 52, color: '#fff', lineHeight: 60 },
  scoreLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  resultTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 24, color: '#0F172A', textAlign: 'center' },
  resultSub: { fontFamily: 'Tajawal_400Regular', fontSize: 15, color: '#64748B', textAlign: 'center' },
  pillsRow: { flexDirection: 'row-reverse', gap: 10 },
  pill: {
    backgroundColor: '#F0FDF4', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  pillText: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 14, color: '#059669' },
  trustRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  trustText: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#10B981' },
});
