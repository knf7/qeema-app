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

interface BankBid {
  id: string;
  name: string;
  abbr: string;
  color: string;
  apr: number;
  prevApr: number;
  status: 'bidding' | 'best' | 'watching';
  monthlyPayment: number;
  savings: number;
}

const LOAN_AMOUNT = 50000;
const LOAN_MONTHS = 60;

function calcMonthly(principal: number, aprPercent: number, months: number) {
  const r = aprPercent / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

const initialBanks: BankBid[] = [
  { id: '1', name: 'البنك الأهلي السعودي', abbr: 'NCB', color: '#0A4D8C', apr: 9.2, prevApr: 9.2, status: 'bidding', monthlyPayment: 0, savings: 0 },
  { id: '2', name: 'بنك الرياض', abbr: 'RB', color: '#B8242A', apr: 8.5, prevApr: 8.5, status: 'best', monthlyPayment: 0, savings: 0 },
  { id: '3', name: 'البنك العربي الوطني', abbr: 'ANB', color: '#1A5E3C', apr: 10.1, prevApr: 10.1, status: 'watching', monthlyPayment: 0, savings: 0 },
  { id: '4', name: 'بنك الإنماء', abbr: 'ALI', color: '#007B4B', apr: 9.8, prevApr: 9.8, status: 'bidding', monthlyPayment: 0, savings: 0 },
  { id: '5', name: 'بنك الجزيرة', abbr: 'BJZ', color: '#5B2D8E', apr: 11.0, prevApr: 11.0, status: 'watching', monthlyPayment: 0, savings: 0 },
].map((b) => ({
  ...b,
  monthlyPayment: calcMonthly(LOAN_AMOUNT, b.apr, LOAN_MONTHS),
  savings: 0,
}));

const { width } = Dimensions.get('window');

export function AuctionScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [banks, setBanks] = useState<BankBid[]>(initialBanks);
  const [timeLeft, setTimeLeft] = useState(90);
  const [accepted, setAccepted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bidCount, setBidCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const headerPulse = useSharedValue(1);
  const acceptScale = useSharedValue(1);
  const acceptOpacity = useSharedValue(0);

  const headerStyle = useAnimatedStyle(() => ({ transform: [{ scale: headerPulse.value }] }));
  const acceptStyle = useAnimatedStyle(() => ({
    transform: [{ scale: acceptScale.value }],
    opacity: acceptOpacity.value,
  }));

  useEffect(() => {
    acceptOpacity.value = withTiming(1, { duration: 600 });

    // Timer countdown
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          clearInterval(intervalRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Auction bids every 1.8s
    intervalRef.current = setInterval(() => {
      setBanks((prev) => {
        const biddingBanks = prev.filter((b) => b.status !== 'watching' && b.apr > 5.5);
        if (biddingBanks.length === 0) return prev;

        const idx = Math.floor(Math.random() * biddingBanks.length);
        const bankId = biddingBanks[idx].id;
        const drop = parseFloat((Math.random() * 0.2 + 0.05).toFixed(2));

        const updated = prev.map((b) =>
          b.id === bankId
            ? {
                ...b,
                prevApr: b.apr,
                apr: parseFloat(Math.max(5.5, b.apr - drop).toFixed(2)),
                monthlyPayment: calcMonthly(LOAN_AMOUNT, Math.max(5.5, b.apr - drop), LOAN_MONTHS),
              }
            : b
        );

        // Mark best
        const minApr = Math.min(...updated.map((b) => b.apr));
        return updated.map((b) => ({
          ...b,
          status: b.apr === minApr ? 'best' : b.status === 'best' ? 'bidding' : b.status,
          savings: calcMonthly(LOAN_AMOUNT, 11.0, LOAN_MONTHS) - b.monthlyPayment,
        }));
      });

      setBidCount((c) => c + 1);

      // Pulse header
      headerPulse.value = withSequence(
        withTiming(1.02, { duration: 150 }),
        withTiming(1, { duration: 150 }),
      );

      Haptics.selectionAsync();
    }, 1800);

    return () => {
      clearInterval(timerRef.current!);
      clearInterval(intervalRef.current!);
    };
  }, []);

  const handleAccept = (bankId: string) => {
    if (accepted) return;
    clearInterval(timerRef.current!);
    clearInterval(intervalRef.current!);
    setAccepted(true);
    setSelectedId(bankId);
    acceptScale.value = withSpring(1.05, { damping: 10 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => onNext(), 3000);
  };

  const bestBank = banks.reduce((a, b) => (a.apr < b.apr ? a : b));
  const timerPct = timeLeft / 90;
  const timerColor = timeLeft > 30 ? '#00C896' : timeLeft > 10 ? '#DCA73E' : '#EF4444';

  const formatTimer = () => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      style={[
        styles.container,
        {
          paddingTop: Platform.OS === 'web' ? 67 : insets.top,
          paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
        },
      ]}
    >
      {/* Header */}
      <LinearGradient colors={['#071810', '#0D2D1F']} style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Animated.View style={headerStyle}>
              <View style={styles.liveChip}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>مباشر</Text>
              </View>
            </Animated.View>
            <Text style={styles.bidCountText}>{bidCount} عرض</Text>
          </View>

          {/* Timer */}
          <View style={styles.timerBlock}>
            <Text style={[styles.timerText, { color: timerColor }]}>{formatTimer()}</Text>
            <View style={styles.timerBar}>
              <View style={[styles.timerFill, { width: `${timerPct * 100}%` as any, backgroundColor: timerColor }]} />
            </View>
          </View>
        </View>

        <Text style={styles.headerTitle}>مزاد قرضك المباشر</Text>

        {/* Loan info row */}
        <View style={styles.loanRow}>
          <View style={styles.loanItem}>
            <Text style={styles.loanLabel}>المبلغ</Text>
            <Text style={styles.loanValue}>٥٠,٠٠٠ ر.س</Text>
          </View>
          <View style={styles.loanDivider} />
          <View style={styles.loanItem}>
            <Text style={styles.loanLabel}>المدة</Text>
            <Text style={styles.loanValue}>٦٠ شهراً</Text>
          </View>
          <View style={styles.loanDivider} />
          <View style={styles.loanItem}>
            <Text style={styles.loanLabel}>أفضل نسبة</Text>
            <Text style={[styles.loanValue, { color: '#DCA73E' }]}>{bestBank.apr.toFixed(2)}٪</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Accepted overlay */}
      {accepted && (
        <Animated.View style={[styles.acceptedOverlay, acceptStyle]}>
          <LinearGradient colors={['#00D4A4', '#00C896']} style={styles.acceptedContent}>
            <Feather name="check-circle" size={48} color="#fff" />
            <Text style={styles.acceptedTitle}>تم قبول العرض!</Text>
            <Text style={styles.acceptedSub}>
              {banks.find((b) => b.id === selectedId)?.name}
            </Text>
            <Text style={styles.acceptedApr}>
              نسبة الفائدة: {banks.find((b) => b.id === selectedId)?.apr.toFixed(2)}٪
            </Text>
            <Text style={styles.acceptedNote}>جارٍ إعداد عقد القرض…</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Bank bids list */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Best offer highlight */}
        <View style={styles.bestSection}>
          <Text style={styles.sectionLabel}>أفضل عرض حالي</Text>
          <BestOfferCard bank={bestBank} onAccept={handleAccept} disabled={accepted || timeLeft === 0} />
        </View>

        <Text style={styles.sectionLabel}>جميع العروض</Text>
        {[...banks]
          .sort((a, b) => a.apr - b.apr)
          .map((bank) => (
            <BidRow
              key={bank.id}
              bank={bank}
              isSelected={selectedId === bank.id}
              onAccept={handleAccept}
              disabled={accepted || timeLeft === 0}
            />
          ))}

        {timeLeft === 0 && !accepted && (
          <View style={styles.expiredBanner}>
            <Feather name="clock" size={18} color="#DCA73E" />
            <Text style={styles.expiredText}>انتهى وقت المزاد — يمكنك قبول أفضل عرض</Text>
          </View>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>
    </Animated.View>
  );
}

function BestOfferCard({
  bank, onAccept, disabled,
}: { bank: BankBid; onAccept: (id: string) => void; disabled: boolean }) {
  const drop = parseFloat((bank.prevApr - bank.apr).toFixed(2));
  const monthly = Math.round(bank.monthlyPayment);
  const saved = Math.round(bank.savings);

  return (
    <View style={bestStyles.card}>
      <LinearGradient colors={['#0D2D1F', '#0A3D28']} style={bestStyles.gradient}>
        {/* Bank */}
        <View style={bestStyles.bankRow}>
          <View style={[bestStyles.avatar, { backgroundColor: bank.color }]}>
            <Text style={bestStyles.abbr}>{bank.abbr}</Text>
          </View>
          <View style={bestStyles.bankInfo}>
            <Text style={bestStyles.bankName}>{bank.name}</Text>
            <View style={bestStyles.goldChip}>
              <Text style={bestStyles.goldChipText}>أفضل عرض</Text>
            </View>
          </View>
        </View>

        {/* APR */}
        <View style={bestStyles.aprRow}>
          <View>
            <Text style={bestStyles.aprLabel}>نسبة الفائدة</Text>
            <View style={bestStyles.aprValue}>
              <Text style={bestStyles.aprNum}>{bank.apr.toFixed(2)}</Text>
              <Text style={bestStyles.aprPct}>٪</Text>
              {drop > 0 && (
                <View style={bestStyles.dropPill}>
                  <Feather name="trending-down" size={11} color="#00C896" />
                  <Text style={bestStyles.dropText}>-{drop.toFixed(2)}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={bestStyles.monthlyBlock}>
            <Text style={bestStyles.monthlyLabel}>القسط الشهري</Text>
            <Text style={bestStyles.monthlyValue}>{monthly.toLocaleString()} ر.س</Text>
          </View>
        </View>

        {saved > 0 && (
          <View style={bestStyles.savingsRow}>
            <Feather name="trending-up" size={14} color="#DCA73E" />
            <Text style={bestStyles.savingsText}>توفير {saved.toLocaleString()} ر.س مقارنةً بأعلى عرض</Text>
          </View>
        )}

        <TouchableOpacity
          onPress={() => onAccept(bank.id)}
          activeOpacity={disabled ? 1 : 0.85}
          disabled={disabled}
          style={bestStyles.acceptBtn}
        >
          <LinearGradient
            colors={['#F0C040', '#DCA73E', '#C8922A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={bestStyles.acceptGrad}
          >
            <Feather name="check" size={18} color="#0D2D1F" />
            <Text style={bestStyles.acceptText}>قبول هذا العرض</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

function BidRow({
  bank, isSelected, onAccept, disabled,
}: { bank: BankBid; isSelected: boolean; onAccept: (id: string) => void; disabled: boolean }) {
  const drop = parseFloat((bank.prevApr - bank.apr).toFixed(2));
  const isBest = bank.status === 'best';

  return (
    <View style={[rowStyles.row, isBest && rowStyles.rowBest, isSelected && rowStyles.rowSelected]}>
      <View style={[rowStyles.avatar, { backgroundColor: bank.color }]}>
        <Text style={rowStyles.abbr}>{bank.abbr}</Text>
      </View>

      <View style={rowStyles.middle}>
        <Text style={rowStyles.bankName}>{bank.name}</Text>
        <View style={rowStyles.statusRow}>
          {isBest && (
            <View style={rowStyles.bestChip}>
              <Text style={rowStyles.bestChipText}>الأفضل</Text>
            </View>
          )}
          {bank.status === 'watching' && (
            <Text style={rowStyles.watchingText}>في انتظار البيانات</Text>
          )}
          {drop > 0 && bank.status !== 'watching' && (
            <View style={rowStyles.dropChip}>
              <Feather name="arrow-down" size={10} color="#00C896" />
              <Text style={rowStyles.dropChipText}>-{drop}٪</Text>
            </View>
          )}
        </View>
      </View>

      <View style={rowStyles.right}>
        <Text style={[rowStyles.apr, isBest && rowStyles.aprBest]}>{bank.apr.toFixed(2)}٪</Text>
        <Text style={rowStyles.monthly}>{Math.round(bank.monthlyPayment).toLocaleString()} ر.س/شهر</Text>
        {!isBest && !isSelected && !disabled && bank.status !== 'watching' && (
          <TouchableOpacity
            onPress={() => onAccept(bank.id)}
            style={rowStyles.selectBtn}
            activeOpacity={0.7}
          >
            <Text style={rowStyles.selectText}>اختر</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5FAF7' },
  header: { paddingHorizontal: 20, paddingVertical: 18 },
  headerTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerLeft: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  liveChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(239,68,68,0.2)', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#EF4444' },
  liveText: { fontFamily: 'Cairo_600SemiBold', fontSize: 12, color: '#FF6B6B' },
  bidCountText: { fontFamily: 'Cairo_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  timerBlock: { alignItems: 'flex-start', gap: 4, minWidth: 70 },
  timerText: { fontFamily: 'Cairo_700Bold', fontSize: 20, textAlign: 'left' },
  timerBar: { width: 70, height: 3, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' },
  timerFill: { height: '100%', borderRadius: 2 },
  headerTitle: { fontFamily: 'Cairo_700Bold', fontSize: 22, color: '#FFFFFF', textAlign: 'center', marginBottom: 14 },
  loanRow: {
    flexDirection: 'row-reverse', backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14, padding: 14,
  },
  loanItem: { flex: 1, alignItems: 'center', gap: 3 },
  loanLabel: { fontFamily: 'Cairo_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
  loanValue: { fontFamily: 'Cairo_700Bold', fontSize: 14, color: '#FFFFFF', textAlign: 'center' },
  loanDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  acceptedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 99, borderRadius: 0,
  },
  acceptedContent: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16,
  },
  acceptedTitle: { fontFamily: 'Cairo_700Bold', fontSize: 32, color: '#fff', textAlign: 'center' },
  acceptedSub: { fontFamily: 'Cairo_600SemiBold', fontSize: 18, color: 'rgba(255,255,255,0.9)', textAlign: 'center' },
  acceptedApr: { fontFamily: 'Cairo_700Bold', fontSize: 22, color: '#fff', textAlign: 'center' },
  acceptedNote: { fontFamily: 'Cairo_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  bestSection: { marginBottom: 16 },
  sectionLabel: {
    fontFamily: 'Cairo_600SemiBold', fontSize: 14, color: '#6B9E87',
    textAlign: 'right', marginBottom: 10,
  },
  expiredBanner: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: '#FBF0D4', borderRadius: 14, padding: 14, marginBottom: 10,
  },
  expiredText: { fontFamily: 'Cairo_600SemiBold', fontSize: 13, color: '#B8882F', flex: 1, textAlign: 'right' },
});

const bestStyles = StyleSheet.create({
  card: {
    borderRadius: 24, overflow: 'hidden',
    shadowColor: '#0D2D1F', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2, shadowRadius: 24, elevation: 10,
  },
  gradient: { padding: 20, gap: 14 },
  bankRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  avatar: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  abbr: { fontFamily: 'Cairo_700Bold', fontSize: 13, color: '#fff' },
  bankInfo: { flex: 1, alignItems: 'flex-end', gap: 5 },
  bankName: { fontFamily: 'Cairo_600SemiBold', fontSize: 15, color: '#FFFFFF', textAlign: 'right' },
  goldChip: {
    backgroundColor: 'rgba(220,167,62,0.2)', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: 'rgba(220,167,62,0.4)',
  },
  goldChipText: { fontFamily: 'Cairo_600SemiBold', fontSize: 11, color: '#DCA73E' },
  aprRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-end' },
  aprLabel: { fontFamily: 'Cairo_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.55)', textAlign: 'right' },
  aprValue: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 6 },
  aprNum: { fontFamily: 'Cairo_800ExtraBold', fontSize: 48, color: '#DCA73E', lineHeight: 56, textAlign: 'right' },
  aprPct: { fontFamily: 'Cairo_700Bold', fontSize: 24, color: '#DCA73E', paddingBottom: 6 },
  dropPill: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(0,200,150,0.2)', borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6,
  },
  dropText: { fontFamily: 'Cairo_600SemiBold', fontSize: 11, color: '#00C896' },
  monthlyBlock: { alignItems: 'flex-start', gap: 3 },
  monthlyLabel: { fontFamily: 'Cairo_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.5)', textAlign: 'left' },
  monthlyValue: { fontFamily: 'Cairo_700Bold', fontSize: 18, color: '#FFFFFF', textAlign: 'left' },
  savingsRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(220,167,62,0.1)', borderRadius: 12, padding: 10,
  },
  savingsText: { fontFamily: 'Cairo_600SemiBold', fontSize: 13, color: '#DCA73E', flex: 1, textAlign: 'right' },
  acceptBtn: {
    borderRadius: 16,
    shadowColor: '#DCA73E', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  acceptGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 16, gap: 10,
  },
  acceptText: { fontFamily: 'Cairo_700Bold', fontSize: 17, color: '#0D2D1F' },
});

const rowStyles = StyleSheet.create({
  row: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, marginBottom: 10,
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12,
    borderWidth: 1.5, borderColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  rowBest: { borderColor: '#DCA73E', backgroundColor: '#FEFCF5' },
  rowSelected: { borderColor: '#00C896', backgroundColor: '#F5FAF7' },
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  abbr: { fontFamily: 'Cairo_700Bold', fontSize: 11, color: '#fff' },
  middle: { flex: 1, gap: 4 },
  bankName: { fontFamily: 'Cairo_600SemiBold', fontSize: 14, color: '#0D1F17', textAlign: 'right' },
  statusRow: { flexDirection: 'row-reverse', gap: 6, alignItems: 'center' },
  bestChip: {
    backgroundColor: '#FBF0D4', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2,
  },
  bestChipText: { fontFamily: 'Cairo_600SemiBold', fontSize: 10, color: '#B8882F' },
  watchingText: { fontFamily: 'Cairo_400Regular', fontSize: 11, color: '#6B9E87' },
  dropChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 2,
    backgroundColor: '#E0F5ED', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2,
  },
  dropChipText: { fontFamily: 'Cairo_600SemiBold', fontSize: 10, color: '#00C896' },
  right: { alignItems: 'flex-start', gap: 3 },
  apr: { fontFamily: 'Cairo_700Bold', fontSize: 18, color: '#0D1F17', textAlign: 'left' },
  aprBest: { color: '#DCA73E' },
  monthly: { fontFamily: 'Cairo_400Regular', fontSize: 11, color: '#6B9E87', textAlign: 'left' },
  selectBtn: {
    backgroundColor: '#E0F5ED', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 4, marginTop: 4,
  },
  selectText: { fontFamily: 'Cairo_600SemiBold', fontSize: 11, color: '#00A87A' },
});
