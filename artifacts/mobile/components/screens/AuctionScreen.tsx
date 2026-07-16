import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
  ScrollView, Dimensions,
} from 'react-native';
import Animated, {
  FadeIn, useSharedValue, useAnimatedStyle,
  withTiming, withSequence, withSpring, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

const LOAN_AMOUNT = 200_000;
const LOAN_MONTHS = 60;
const STANDARD_APR = 5.84;
const TARGET_MIN_APR = 3.12;

function calcMonthly(principal: number, aprPct: number, months: number) {
  const r = aprPct / 100 / 12;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

const baselineMonthly = calcMonthly(LOAN_AMOUNT, STANDARD_APR, LOAN_MONTHS);

interface BankBid {
  id: string;
  name: string;
  abbr: string;
  color: string;
  apr: number;
  prevApr: number;
  floor: number; // each bank has a slightly different floor
}

const initialBanks: BankBid[] = [
  { id: '1', name: 'البنك الأهلي السعودي', abbr: 'SNB', color: '#1A3C6E', apr: STANDARD_APR, prevApr: STANDARD_APR, floor: 3.12 },
  { id: '2', name: 'بنك الراجحي',           abbr: 'RJH', color: '#1B6B3A', apr: STANDARD_APR, prevApr: STANDARD_APR, floor: 3.35 },
  { id: '3', name: 'بنك الإنماء',            abbr: 'ALI', color: '#005C31', apr: STANDARD_APR, prevApr: STANDARD_APR, floor: 3.48 },
  { id: '4', name: 'البنك العربي الوطني',   abbr: 'ANB', color: '#8B1A1A', apr: STANDARD_APR, prevApr: STANDARD_APR, floor: 3.60 },
  { id: '5', name: 'بنك الجزيرة',            abbr: 'BJZ', color: '#4A2080', apr: STANDARD_APR, prevApr: STANDARD_APR, floor: 3.72 },
];

export function AuctionScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [banks, setBanks] = useState<BankBid[]>(initialBanks);
  const [timeLeft, setTimeLeft] = useState(60);
  const [accepted, setAccepted] = useState(false);
  const [acceptedId, setAcceptedId] = useState<string | null>(null);
  const [bidCount, setBidCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const bidRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkScale = useSharedValue(0.6);
  const checkOpacity = useSharedValue(0);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkOpacity.value,
  }));

  useEffect(() => {
    // Countdown
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          clearInterval(bidRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Bids every ~1.8s — each bank races toward its floor
    bidRef.current = setInterval(() => {
      setBanks((prev) => {
        // pick a random bank that hasn't hit its floor yet
        const eligible = prev.filter((b) => b.apr > b.floor + 0.05);
        if (eligible.length === 0) return prev;

        const target = eligible[Math.floor(Math.random() * eligible.length)];
        const drop = parseFloat((Math.random() * 0.18 + 0.06).toFixed(2));
        const newApr = parseFloat(Math.max(target.floor, target.apr - drop).toFixed(2));

        return prev.map((b) =>
          b.id === target.id
            ? { ...b, prevApr: b.apr, apr: newApr }
            : b
        );
      });
      setBidCount((c) => c + 1);
      Haptics.selectionAsync();
    }, 1800);

    return () => {
      clearInterval(timerRef.current!);
      clearInterval(bidRef.current!);
    };
  }, []);

  const handleAccept = (id: string) => {
    if (accepted) return;
    clearInterval(timerRef.current!);
    clearInterval(bidRef.current!);
    setAccepted(true);
    setAcceptedId(id);
    checkOpacity.value = withTiming(1, { duration: 400 });
    checkScale.value = withSpring(1, { damping: 10 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => onNext(), 3200);
  };

  const sorted = [...banks].sort((a, b) => a.apr - b.apr);
  const best = sorted[0];
  const bestMonthly = Math.round(calcMonthly(LOAN_AMOUNT, best.apr, LOAN_MONTHS));
  const savings = Math.round((baselineMonthly - calcMonthly(LOAN_AMOUNT, best.apr, LOAN_MONTHS)) * LOAN_MONTHS);
  const timerColor = timeLeft > 20 ? '#10B981' : timeLeft > 8 ? '#F59E0B' : '#EF4444';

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
        <View style={styles.headerTopRow}>
          {/* Live badge */}
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>مباشر · {bidCount} عرض</Text>
          </View>
          {/* Timer */}
          <View style={[styles.timerBox, { borderColor: `${timerColor}33` }]}>
            <Feather name="clock" size={13} color={timerColor} />
            <Text style={[styles.timerText, { color: timerColor }]}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </Text>
          </View>
        </View>

        <Text style={styles.headerTitle}>المنافسة المباشرة</Text>
        <Text style={styles.headerSub}>البنوك تتنافس للحصول على ملفّك المميّز</Text>

        {/* Summary strip */}
        <View style={styles.summaryStrip}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>المبلغ</Text>
            <Text style={styles.summaryVal}>٢٠٠,٠٠٠ ر.س</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>السعر المبدئي</Text>
            <Text style={[styles.summaryVal, { color: '#EF4444', textDecorationLine: 'line-through' }]}>
              {STANDARD_APR}٪
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>أفضل عرض الآن</Text>
            <Text style={[styles.summaryVal, { color: '#10B981' }]}>{best.apr.toFixed(2)}٪</Text>
          </View>
        </View>
      </View>

      {/* Accepted overlay */}
      {accepted && (
        <Animated.View style={[styles.acceptedOverlay, checkStyle]}>
          <LinearGradient colors={['#34D399', '#10B981', '#059669']} style={styles.acceptedContent}>
            <View style={styles.acceptedCheck}>
              <Feather name="check" size={44} color="#fff" />
            </View>
            <Text style={styles.acceptedTitle}>تم قبول العرض! 🎉</Text>
            <Text style={styles.acceptedBank}>{banks.find((b) => b.id === acceptedId)?.name}</Text>
            <Text style={styles.acceptedApr}>
              {banks.find((b) => b.id === acceptedId)?.apr.toFixed(2)}٪ APR
            </Text>
            <View style={styles.acceptedSavingsBox}>
              <Text style={styles.acceptedSavingsLabel}>إجمالي التوفير</Text>
              <Text style={styles.acceptedSavingsVal}>
                {Math.round((baselineMonthly - calcMonthly(LOAN_AMOUNT, banks.find((b) => b.id === acceptedId)?.apr ?? STANDARD_APR, LOAN_MONTHS)) * LOAN_MONTHS).toLocaleString()} ر.س
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Savings counter */}
        <View style={styles.savingsCard}>
          <Feather name="trending-down" size={20} color="#10B981" />
          <View style={styles.savingsInfo}>
            <Text style={styles.savingsLabel}>توفيرك حتى الآن</Text>
            <Text style={styles.savingsAmount}>
              {savings > 0 ? savings.toLocaleString() : '---'} ر.س
            </Text>
          </View>
          <View style={styles.savingsVsBox}>
            <Text style={styles.savingsVsLabel}>مقارنةً بالسعر القياسي</Text>
            <Text style={styles.savingsVsRate}>{STANDARD_APR}٪</Text>
          </View>
        </View>

        {/* Best offer */}
        <Text style={styles.sectionLabel}>أفضل عرض حالي</Text>
        <BestCard
          bank={best}
          monthly={bestMonthly}
          savings={savings}
          onAccept={handleAccept}
          disabled={accepted || timeLeft === 0}
        />

        {/* All bids */}
        <Text style={styles.sectionLabel}>جميع العروض</Text>
        {sorted.map((bank, i) => (
          <BidRow
            key={bank.id}
            bank={bank}
            rank={i + 1}
            isBest={bank.id === best.id}
            onAccept={handleAccept}
            disabled={accepted || timeLeft === 0}
          />
        ))}

        {timeLeft === 0 && !accepted && (
          <View style={styles.expiredBanner}>
            <Feather name="alert-circle" size={16} color="#F59E0B" />
            <Text style={styles.expiredText}>انتهى وقت المزاد — يمكنك قبول أفضل عرض الآن</Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </Animated.View>
  );
}

function BestCard({ bank, monthly, savings, onAccept, disabled }: {
  bank: BankBid; monthly: number; savings: number;
  onAccept: (id: string) => void; disabled: boolean;
}) {
  const drop = parseFloat((bank.prevApr - bank.apr).toFixed(2));

  return (
    <View style={bestStyles.card}>
      {/* Bank row */}
      <View style={bestStyles.bankRow}>
        <View style={[bestStyles.avatar, { backgroundColor: bank.color }]}>
          <Text style={bestStyles.abbr}>{bank.abbr}</Text>
        </View>
        <View style={bestStyles.bankMeta}>
          <Text style={bestStyles.bankName}>{bank.name}</Text>
          <View style={bestStyles.bestChip}>
            <Feather name="award" size={11} color="#059669" />
            <Text style={bestStyles.bestChipText}>أفضل عرض</Text>
          </View>
        </View>
      </View>

      {/* APR */}
      <View style={bestStyles.aprRow}>
        <View>
          <Text style={bestStyles.aprLabel}>نسبة الفائدة السنوية</Text>
          <View style={bestStyles.aprValRow}>
            <Text style={bestStyles.aprNum}>{bank.apr.toFixed(2)}</Text>
            <Text style={bestStyles.aprPct}>٪</Text>
            {drop > 0 && (
              <View style={bestStyles.dropPill}>
                <Feather name="arrow-down" size={10} color="#10B981" />
                <Text style={bestStyles.dropText}>-{drop.toFixed(2)}</Text>
              </View>
            )}
          </View>
        </View>
        <View style={bestStyles.monthlyBlock}>
          <Text style={bestStyles.monthlyLabel}>القسط الشهري</Text>
          <Text style={bestStyles.monthlyVal}>{monthly.toLocaleString()}</Text>
          <Text style={bestStyles.monthlyUnit}>ر.س/شهر</Text>
        </View>
      </View>

      {savings > 0 && (
        <View style={bestStyles.savingsRow}>
          <Feather name="trending-down" size={14} color="#10B981" />
          <Text style={bestStyles.savingsText}>
            توفير {savings.toLocaleString()} ر.س مقارنةً بالسعر القياسي ({STANDARD_APR}٪)
          </Text>
        </View>
      )}

      {/* Accept button */}
      <TouchableOpacity
        onPress={() => onAccept(bank.id)}
        disabled={disabled}
        activeOpacity={0.85}
        style={[bestStyles.acceptBtn, disabled && { opacity: 0.5 }]}
      >
        <LinearGradient
          colors={['#34D399', '#10B981', '#059669']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={bestStyles.acceptGrad}
        >
          <Feather name="check" size={18} color="#fff" />
          <Text style={bestStyles.acceptText}>قبول العرض</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

function BidRow({ bank, rank, isBest, onAccept, disabled }: {
  bank: BankBid; rank: number; isBest: boolean;
  onAccept: (id: string) => void; disabled: boolean;
}) {
  const drop = parseFloat((bank.prevApr - bank.apr).toFixed(2));
  const monthly = Math.round(calcMonthly(LOAN_AMOUNT, bank.apr, LOAN_MONTHS));

  return (
    <View style={[rowStyles.row, isBest && rowStyles.rowBest]}>
      <Text style={[rowStyles.rank, isBest && rowStyles.rankBest]}>#{rank}</Text>

      <View style={[rowStyles.avatar, { backgroundColor: bank.color }]}>
        <Text style={rowStyles.abbr}>{bank.abbr}</Text>
      </View>

      <View style={rowStyles.middle}>
        <Text style={rowStyles.name}>{bank.name}</Text>
        {drop > 0 && (
          <View style={rowStyles.dropChip}>
            <Feather name="arrow-down" size={9} color="#10B981" />
            <Text style={rowStyles.dropChipText}>-{drop.toFixed(2)}٪</Text>
          </View>
        )}
      </View>

      <View style={rowStyles.right}>
        <Text style={[rowStyles.apr, isBest && rowStyles.aprBest]}>{bank.apr.toFixed(2)}٪</Text>
        <Text style={rowStyles.monthly}>{monthly.toLocaleString()} ر.س</Text>
        {!isBest && !disabled && (
          <TouchableOpacity onPress={() => onAccept(bank.id)} style={rowStyles.selectBtn}>
            <Text style={rowStyles.selectText}>اختر</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header: {
    backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 3,
    gap: 10,
  },
  headerTopRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  liveBadge: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    backgroundColor: '#FEF2F2', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: '#FECACA',
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#EF4444' },
  liveText: { fontFamily: 'Tajawal_700Bold', fontSize: 12, color: '#EF4444' },
  timerBox: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
    borderWidth: 1.5, borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  timerText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14 },
  headerTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 22, color: '#0F172A', textAlign: 'center' },
  headerSub: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#64748B', textAlign: 'center' },

  summaryStrip: {
    flexDirection: 'row-reverse', backgroundColor: '#F8FAFC',
    borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#E2E8F0',
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: 3 },
  summaryLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8', textAlign: 'center' },
  summaryVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'center' },
  summaryDivider: { width: 1, backgroundColor: '#E2E8F0' },

  acceptedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99,
  },
  acceptedContent: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
  acceptedCheck: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  acceptedTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 30, color: '#fff', textAlign: 'center' },
  acceptedBank: { fontFamily: 'Tajawal_700Bold', fontSize: 18, color: 'rgba(255,255,255,0.9)', textAlign: 'center' },
  acceptedApr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 24, color: '#fff', textAlign: 'center' },
  acceptedSavingsBox: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16,
    paddingHorizontal: 24, paddingVertical: 14, alignItems: 'center', gap: 4,
  },
  acceptedSavingsLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  acceptedSavingsVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 28, color: '#fff' },

  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  savingsCard: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12,
    backgroundColor: '#ECFDF5', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#A7F3D0', marginBottom: 20,
  },
  savingsInfo: { flex: 1, alignItems: 'flex-end', gap: 2 },
  savingsLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#059669' },
  savingsAmount: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 22, color: '#065F46' },
  savingsVsBox: { alignItems: 'flex-start', gap: 2 },
  savingsVsLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 10, color: '#94A3B8' },
  savingsVsRate: {
    fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#EF4444',
    textDecorationLine: 'line-through',
  },

  sectionLabel: {
    fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A',
    textAlign: 'right', marginBottom: 10,
  },

  expiredBanner: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: '#FFFBEB', borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: '#FDE68A',
  },
  expiredText: { fontFamily: 'Tajawal_700Bold', fontSize: 13, color: '#92400E', flex: 1, textAlign: 'right' },
});

const bestStyles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20,
    marginBottom: 20,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12, shadowRadius: 20, elevation: 8,
    borderWidth: 2, borderColor: '#A7F3D0',
    gap: 16,
  },
  bankRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  avatar: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  abbr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 13, color: '#fff' },
  bankMeta: { flex: 1, alignItems: 'flex-end', gap: 5 },
  bankName: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 15, color: '#0F172A', textAlign: 'right' },
  bestChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 4,
    backgroundColor: '#ECFDF5', borderRadius: 12,
    paddingHorizontal: 9, paddingVertical: 3,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  bestChipText: { fontFamily: 'Tajawal_700Bold', fontSize: 11, color: '#059669' },
  aprRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-end' },
  aprLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8', textAlign: 'right', marginBottom: 4 },
  aprValRow: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 5 },
  aprNum: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 52, color: '#0F172A', lineHeight: 60 },
  aprPct: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 24, color: '#0F172A', paddingBottom: 6 },
  dropPill: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 2,
    backgroundColor: '#ECFDF5', borderRadius: 10,
    paddingHorizontal: 7, paddingVertical: 3, marginBottom: 5,
  },
  dropText: { fontFamily: 'Tajawal_700Bold', fontSize: 11, color: '#10B981' },
  monthlyBlock: { alignItems: 'flex-start', gap: 2 },
  monthlyLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8' },
  monthlyVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 20, color: '#0F172A' },
  monthlyUnit: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#64748B' },
  savingsRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: '#ECFDF5', borderRadius: 12, padding: 10,
  },
  savingsText: { fontFamily: 'Tajawal_700Bold', fontSize: 13, color: '#065F46', flex: 1, textAlign: 'right' },
  acceptBtn: {
    borderRadius: 16,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 12, elevation: 6,
  },
  acceptGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 16, gap: 10,
  },
  acceptText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 18, color: '#fff' },
});

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 10,
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, marginBottom: 10,
    borderWidth: 1.5, borderColor: '#F1F5F9',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03, shadowRadius: 6, elevation: 2,
  },
  rowBest: { borderColor: '#A7F3D0', backgroundColor: '#F0FDF4' },
  rank: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 13, color: '#94A3B8', width: 22, textAlign: 'center' },
  rankBest: { color: '#10B981' },
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  abbr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 11, color: '#fff' },
  middle: { flex: 1, alignItems: 'flex-end', gap: 4 },
  name: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  dropChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 2,
    backgroundColor: '#ECFDF5', borderRadius: 8,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  dropChipText: { fontFamily: 'Tajawal_700Bold', fontSize: 10, color: '#10B981' },
  right: { alignItems: 'flex-start', gap: 2, minWidth: 80 },
  apr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 18, color: '#0F172A' },
  aprBest: { color: '#10B981' },
  monthly: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8' },
  selectBtn: {
    backgroundColor: '#F0FDF4', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4, marginTop: 4,
  },
  selectText: { fontFamily: 'Tajawal_700Bold', fontSize: 11, color: '#10B981' },
});
