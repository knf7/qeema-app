import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView,
} from 'react-native';
import Animated, {
  FadeIn, useSharedValue, useAnimatedStyle,
  withTiming, withRepeat, withSequence, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

const banks = [
  { id: '1', name: 'البنك الأهلي السعودي', abbr: 'NCB', color: '#0A4D8C' },
  { id: '2', name: 'بنك الرياض', abbr: 'RB', color: '#B8242A' },
  { id: '3', name: 'البنك العربي الوطني', abbr: 'ANB', color: '#1A6B3C' },
  { id: '4', name: 'بنك الإنماء', abbr: 'ALI', color: '#00A651' },
];

type Phase = 'connect' | 'analyzing' | 'done';

export function OpenBankingScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [connected, setConnected] = useState<Record<string, boolean>>({});
  const [phase, setPhase] = useState<Phase>('connect');
  const [analysisStep, setAnalysisStep] = useState(0);

  const spinValue = useSharedValue(0);
  const progressWidth = useSharedValue(0);
  const resultsOpacity = useSharedValue(0);
  const resultsTranslate = useSharedValue(20);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinValue.value * 360}deg` }],
  }));
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%` as any,
  }));
  const resultsStyle = useAnimatedStyle(() => ({
    opacity: resultsOpacity.value,
    transform: [{ translateY: resultsTranslate.value }],
  }));

  const analysisSteps = [
    'جارٍ فك تشفير التوصيل…',
    'تحليل تاريخ المعاملات…',
    'احتساب الجدارة الائتمانية…',
    'إعداد ملفك المالي…',
  ];

  const toggleBank = (id: string) => {
    if (phase !== 'connect') return;
    Haptics.selectionAsync();
    setConnected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const connectedCount = Object.values(connected).filter(Boolean).length;

  const startAnalysis = () => {
    if (connectedCount === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPhase('analyzing');
    spinValue.value = withRepeat(withTiming(1, { duration: 1000, easing: Easing.linear }), -1);
    progressWidth.value = withTiming(100, { duration: 3600, easing: Easing.inOut(Easing.ease) });

    let step = 0;
    const stepInterval = setInterval(() => {
      step++;
      setAnalysisStep(step);
      if (step >= analysisSteps.length - 1) clearInterval(stepInterval);
    }, 900);

    setTimeout(() => {
      setPhase('done');
      spinValue.value = 0;
      resultsOpacity.value = withTiming(1, { duration: 600 });
      resultsTranslate.value = withTiming(0, { duration: 600, easing: Easing.out(Easing.ease) });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 3800);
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
      {/* Header */}
      <LinearGradient colors={['#0D2D1F', '#0D3D28']} style={styles.header}>
        <Text style={styles.headerTitle}>ربط الحسابات البنكية</Text>
        <Text style={styles.headerSub}>بيانات مشفّرة · محمية بمعيار PSD2</Text>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {phase === 'connect' && (
          <>
            <Text style={styles.sectionLabel}>اختر بنوكك لربط بياناتك</Text>

            {banks.map((bank) => {
              const isOn = !!connected[bank.id];
              return (
                <TouchableOpacity
                  key={bank.id}
                  onPress={() => toggleBank(bank.id)}
                  activeOpacity={0.8}
                  style={[styles.bankCard, isOn && styles.bankCardActive]}
                >
                  {/* Avatar */}
                  <View style={[styles.bankAvatar, { backgroundColor: bank.color }]}>
                    <Text style={styles.bankAbbr}>{bank.abbr}</Text>
                  </View>
                  <Text style={styles.bankName}>{bank.name}</Text>

                  {/* Toggle */}
                  <View style={[styles.toggle, isOn && styles.toggleOn]}>
                    <View style={[styles.toggleKnob, isOn && styles.toggleKnobOn]} />
                  </View>
                </TouchableOpacity>
              );
            })}

            {connectedCount > 0 && (
              <View style={styles.connectedBadge}>
                <Feather name="link" size={14} color="#00C896" />
                <Text style={styles.connectedText}>
                  {connectedCount} {connectedCount === 1 ? 'حساب متصل' : 'حسابات متصلة'}
                </Text>
              </View>
            )}
          </>
        )}

        {phase === 'analyzing' && (
          <View style={styles.analyzingBlock}>
            {/* Spinner */}
            <View style={styles.spinnerOuter}>
              <Animated.View style={[styles.spinnerRing, spinStyle]} />
              <LinearGradient colors={['#00D4A4', '#00C896']} style={styles.spinnerInner}>
                <Feather name="cpu" size={28} color="#fff" />
              </LinearGradient>
            </View>

            <Text style={styles.analyzingTitle}>جارٍ تحليل بياناتك</Text>
            <Text style={styles.analyzingStep}>{analysisSteps[analysisStep]}</Text>

            {/* Progress bar */}
            <View style={styles.progressBar}>
              <Animated.View style={[styles.progressFill, progressStyle]} />
            </View>
            <Text style={styles.secureNote}>🔒 بياناتك لن تُشارَك مع أي طرف ثالث</Text>
          </View>
        )}

        {phase === 'done' && (
          <Animated.View style={[styles.resultsBlock, resultsStyle]}>
            {/* Success header */}
            <View style={styles.successHeader}>
              <LinearGradient colors={['#00D4A4', '#00C896']} style={styles.successIconCircle}>
                <Feather name="check" size={28} color="#fff" />
              </LinearGradient>
              <Text style={styles.successTitle}>تم تحليل بياناتك بنجاح</Text>
            </View>

            {/* Credit score */}
            <View style={styles.scoreCard}>
              <LinearGradient colors={['#0D2D1F', '#0A4030']} style={styles.scoreGrad}>
                <Text style={styles.scoreLabel}>نقاط الجدارة الائتمانية</Text>
                <Text style={styles.scoreValue}>785</Text>
                <View style={styles.scoreBar}>
                  <LinearGradient
                    colors={['#DCA73E', '#F0C040']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.scoreBarFill, { width: '78.5%' }]}
                  />
                </View>
                <Text style={styles.scoreRating}>ممتاز • أعلى من 80٪ من المتقدمين</Text>
              </LinearGradient>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              {[
                { label: 'الدخل الشهري', value: '١٥,٠٠٠', unit: 'ر.س' },
                { label: 'الالتزامات', value: '٢,٢٠٠', unit: 'ر.س' },
                { label: 'نسبة الدَّيْن', value: '١٤٪', unit: '' },
              ].map((stat) => (
                <View key={stat.label} style={styles.statBox}>
                  <Text style={styles.statValue}>{stat.value} <Text style={styles.statUnit}>{stat.unit}</Text></Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* CTA */}
      <View style={styles.ctaArea}>
        {phase === 'connect' && (
          <TouchableOpacity
            onPress={startAnalysis}
            activeOpacity={connectedCount === 0 ? 1 : 0.85}
            disabled={connectedCount === 0}
            style={[styles.ctaBtn, connectedCount === 0 && styles.ctaBtnDisabled]}
          >
            <LinearGradient
              colors={connectedCount === 0 ? ['#D4EDE2', '#D4EDE2'] : ['#00D4A4', '#00C896', '#00A87A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGrad}
            >
              <Feather name="link-2" size={20} color={connectedCount === 0 ? '#6B9E87' : '#fff'} />
              <Text style={[styles.ctaText, connectedCount === 0 && styles.ctaTextDisabled]}>
                تحليل البيانات وبدء المزاد
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
        {phase === 'done' && (
          <TouchableOpacity onPress={onNext} activeOpacity={0.85} style={styles.ctaBtn}>
            <LinearGradient
              colors={['#DCA73E', '#F0C040', '#DCA73E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGrad}
            >
              <Feather name="zap" size={20} color="#0D2D1F" />
              <Text style={[styles.ctaText, { color: '#0D2D1F' }]}>ابدأ المزاد الآن</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5FAF7' },
  header: { paddingHorizontal: 24, paddingVertical: 24, alignItems: 'center' },
  headerTitle: { fontFamily: 'Cairo_700Bold', fontSize: 22, color: '#FFFFFF', textAlign: 'center' },
  headerSub: { fontFamily: 'Cairo_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.55)', textAlign: 'center', marginTop: 4 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 8 },
  sectionLabel: { fontFamily: 'Cairo_600SemiBold', fontSize: 15, color: '#0D1F17', textAlign: 'right', marginBottom: 14 },
  bankCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16,
    flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  bankCardActive: { borderColor: '#00C896', backgroundColor: '#F5FAF7' },
  bankAvatar: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginLeft: 14,
  },
  bankAbbr: { fontFamily: 'Cairo_700Bold', fontSize: 12, color: '#FFFFFF' },
  bankName: { flex: 1, fontFamily: 'Cairo_600SemiBold', fontSize: 15, color: '#0D1F17', textAlign: 'right' },
  toggle: {
    width: 46, height: 26, borderRadius: 13,
    backgroundColor: '#E0EDE8', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleOn: { backgroundColor: '#00C896' },
  toggleKnob: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15, shadowRadius: 2, elevation: 2,
    alignSelf: 'flex-start',
  },
  toggleKnobOn: { alignSelf: 'flex-end' },
  connectedBadge: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginTop: 8, marginBottom: 4,
    backgroundColor: '#E0F5ED', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
  },
  connectedText: { fontFamily: 'Cairo_600SemiBold', fontSize: 13, color: '#00A87A' },
  analyzingBlock: { alignItems: 'center', paddingVertical: 40, gap: 20 },
  spinnerOuter: { width: 100, height: 100, alignItems: 'center', justifyContent: 'center' },
  spinnerRing: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    borderWidth: 3, borderColor: 'transparent',
    borderTopColor: '#00C896', borderRightColor: '#00C89640',
  },
  spinnerInner: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  analyzingTitle: { fontFamily: 'Cairo_700Bold', fontSize: 20, color: '#0D1F17', textAlign: 'center' },
  analyzingStep: { fontFamily: 'Cairo_400Regular', fontSize: 14, color: '#6B9E87', textAlign: 'center' },
  progressBar: { width: '80%', height: 6, backgroundColor: '#E0F5ED', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: '#00C896' },
  secureNote: { fontFamily: 'Cairo_400Regular', fontSize: 12, color: '#6B9E87', textAlign: 'center' },
  resultsBlock: { gap: 16 },
  successHeader: { alignItems: 'center', gap: 12 },
  successIconCircle: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#00C896', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  successTitle: { fontFamily: 'Cairo_700Bold', fontSize: 20, color: '#0D1F17', textAlign: 'center' },
  scoreCard: {
    borderRadius: 20, overflow: 'hidden',
    shadowColor: '#0D2D1F', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 20, elevation: 8,
  },
  scoreGrad: { padding: 24, alignItems: 'center', gap: 10 },
  scoreLabel: { fontFamily: 'Cairo_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  scoreValue: { fontFamily: 'Cairo_800ExtraBold', fontSize: 64, color: '#DCA73E', lineHeight: 76, textAlign: 'center' },
  scoreBar: { width: '100%', height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: 3 },
  scoreRating: { fontFamily: 'Cairo_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.55)', textAlign: 'center' },
  statsRow: { flexDirection: 'row-reverse', gap: 10 },
  statBox: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16,
    alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statValue: { fontFamily: 'Cairo_700Bold', fontSize: 16, color: '#0D1F17', textAlign: 'center' },
  statUnit: { fontFamily: 'Cairo_400Regular', fontSize: 13 },
  statLabel: { fontFamily: 'Cairo_400Regular', fontSize: 11, color: '#6B9E87', textAlign: 'center' },
  ctaArea: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  ctaBtn: {
    borderRadius: 18,
    shadowColor: '#00C896', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25, shadowRadius: 16, elevation: 8,
  },
  ctaBtnDisabled: { shadowOpacity: 0 },
  ctaGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, borderRadius: 18, gap: 10,
  },
  ctaText: { fontFamily: 'Cairo_700Bold', fontSize: 17, color: '#FFFFFF' },
  ctaTextDisabled: { color: '#6B9E87' },
});
