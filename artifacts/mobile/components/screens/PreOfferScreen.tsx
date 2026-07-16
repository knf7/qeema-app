import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
} from 'react-native';
import Animated, {
  FadeIn, useSharedValue, useAnimatedStyle,
  withTiming, withDelay, withSequence, withSpring, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

const LOAN_AMOUNT = 200_000;
const LOAN_MONTHS = 60;
const STANDARD_APR = 5.84;

function calcMonthly(principal: number, aprPct: number, months: number) {
  const r = aprPct / 100 / 12;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

const standardMonthly = Math.round(calcMonthly(LOAN_AMOUNT, STANDARD_APR, LOAN_MONTHS));
const potentialSavings = Math.round(
  (calcMonthly(LOAN_AMOUNT, STANDARD_APR, LOAN_MONTHS) - calcMonthly(LOAN_AMOUNT, 3.12, LOAN_MONTHS)) * LOAN_MONTHS
);

export function PreOfferScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();

  const cardY = useSharedValue(40);
  const cardOpacity = useSharedValue(0);
  const btnScale = useSharedValue(0.92);
  const btnOpacity = useSharedValue(0);
  const savingsBounce = useSharedValue(0.8);
  const savingsOpacity = useSharedValue(0);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cardY.value }],
    opacity: cardOpacity.value,
  }));
  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
    opacity: btnOpacity.value,
  }));
  const savingsStyle = useAnimatedStyle(() => ({
    transform: [{ scale: savingsBounce.value }],
    opacity: savingsOpacity.value,
  }));

  useEffect(() => {
    cardOpacity.value = withTiming(1, { duration: 600 });
    cardY.value = withTiming(0, { duration: 600, easing: Easing.out(Easing.ease) });
    savingsOpacity.value = withDelay(500, withTiming(1, { duration: 500 }));
    savingsBounce.value = withDelay(500, withSpring(1, { damping: 12 }));
    btnOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    btnScale.value = withDelay(700, withSpring(1, { damping: 10 }));
  }, []);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    btnScale.value = withSequence(
      withTiming(0.96, { duration: 100 }),
      withSpring(1, { damping: 8 }),
    );
    setTimeout(onNext, 200);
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
        <View style={styles.tagRow}>
          <View style={styles.tag}>
            <Feather name="check-circle" size={13} color="#059669" />
            <Text style={styles.tagText}>مؤهَّل للقرض</Text>
          </View>
        </View>
        <Text style={styles.title}>عرضك الحالي</Text>
        <Text style={styles.subtitle}>
          بناءً على ملفّك الائتماني، هذا هو العرض القياسي من البنوك
        </Text>
      </View>

      {/* Standard offer card */}
      <Animated.View style={[styles.offerCard, cardStyle]}>
        <View style={styles.offerHeader}>
          <Text style={styles.offerBankLabel}>العرض القياسي من السوق</Text>
          <View style={styles.standardChip}>
            <Text style={styles.standardChipText}>سعر السوق</Text>
          </View>
        </View>

        <View style={styles.aprBlock}>
          <Text style={styles.aprNum}>{STANDARD_APR.toFixed(2)}</Text>
          <Text style={styles.aprPct}>٪</Text>
          <Text style={styles.aprLabel}>APR سنوي</Text>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>القسط الشهري</Text>
            <Text style={styles.detailValue}>{standardMonthly.toLocaleString()} ر.س</Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>مبلغ القرض</Text>
            <Text style={styles.detailValue}>{LOAN_AMOUNT.toLocaleString()} ر.س</Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>المدة</Text>
            <Text style={styles.detailValue}>{LOAN_MONTHS} شهراً</Text>
          </View>
        </View>
      </Animated.View>

      {/* Potential savings teaser */}
      <Animated.View style={[styles.savingsCard, savingsStyle]}>
        <Feather name="trending-down" size={20} color="#10B981" />
        <View style={styles.savingsText}>
          <Text style={styles.savingsTitle}>
            وفّر حتى {potentialSavings.toLocaleString()} ر.س
          </Text>
          <Text style={styles.savingsSub}>مقارنةً بالعرض القياسي الحالي</Text>
        </View>
        <Feather name="chevron-left" size={18} color="#10B981" />
      </Animated.View>

      {/* The BIG CTA */}
      <View style={styles.ctaArea}>
        <Animated.View style={btnStyle}>
          <TouchableOpacity onPress={handlePress} activeOpacity={0.88}>
            <LinearGradient
              colors={['#34D399', '#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bigBtn}
            >
              <Feather name="zap" size={22} color="#fff" />
              <Text style={styles.bigBtnText}>ألقى عرض أفضل</Text>
              <Text style={styles.bigBtnSub}>دع البنوك تتنافس عليك</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.ctaNote}>
          مجاني تماماً · لا التزام · نتائج فورية
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 16, gap: 10, alignItems: 'center' },
  tagRow: { flexDirection: 'row-reverse' },
  tag: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
    backgroundColor: '#ECFDF5', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  tagText: { fontFamily: 'Tajawal_700Bold', fontSize: 12, color: '#059669' },
  title: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 26, color: '#0F172A', textAlign: 'center' },
  subtitle: { fontFamily: 'Tajawal_400Regular', fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22 },

  offerCard: {
    marginHorizontal: 20, borderRadius: 24,
    backgroundColor: '#FFFFFF', padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07, shadowRadius: 20, elevation: 6,
    gap: 20, marginBottom: 14,
  },
  offerHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  offerBankLabel: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 14, color: '#0F172A' },
  standardChip: {
    backgroundColor: '#FEF3C7', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: '#FDE68A',
  },
  standardChipText: { fontFamily: 'Tajawal_700Bold', fontSize: 11, color: '#92400E' },

  aprBlock: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 4 },
  aprNum: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 64, color: '#0F172A', lineHeight: 72 },
  aprPct: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 28, color: '#0F172A', paddingBottom: 8 },
  aprLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 14, color: '#94A3B8', paddingBottom: 10, marginRight: 8 },

  detailsRow: {
    flexDirection: 'row-reverse', backgroundColor: '#F8FAFC',
    borderRadius: 14, padding: 14,
  },
  detailItem: { flex: 1, alignItems: 'center', gap: 4 },
  detailLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8', textAlign: 'center' },
  detailValue: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'center' },
  detailDivider: { width: 1, backgroundColor: '#E2E8F0' },

  savingsCard: {
    marginHorizontal: 20, borderRadius: 16, padding: 16,
    backgroundColor: '#F0FDF4', flexDirection: 'row-reverse',
    alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: '#A7F3D0',
    marginBottom: 20,
  },
  savingsText: { flex: 1, alignItems: 'flex-end', gap: 2 },
  savingsTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 15, color: '#065F46' },
  savingsSub: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#059669' },
  savingsArrow: { fontSize: 18, color: '#10B981' },

  ctaArea: { paddingHorizontal: 20, gap: 12 },
  bigBtn: {
    borderRadius: 22, paddingVertical: 22, paddingHorizontal: 28,
    alignItems: 'center', gap: 6,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35, shadowRadius: 20, elevation: 10,
  },
  bigBtnText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 22, color: '#fff' },
  bigBtnSub: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  ctaNote: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8', textAlign: 'center' },
});
