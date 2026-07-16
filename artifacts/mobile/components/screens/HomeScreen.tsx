import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Platform, Dimensions,
} from 'react-native';
import Animated, {
  FadeIn, FadeInDown,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

interface Props {
  onNegotiate: () => void;
}

const { width } = Dimensions.get('window');

const QUICK_ACTIONS = [
  { id: '1', icon: 'file-text' as const,  label: 'طلب قرض',       color: '#3B82F6', bg: '#EFF6FF' },
  { id: '2', icon: 'pie-chart' as const,  label: 'تحليل مالي',    color: '#8B5CF6', bg: '#F5F3FF' },
  { id: '3', icon: 'clock' as const,      label: 'سجل العروض',    color: '#F59E0B', bg: '#FFFBEB' },
  { id: '4', icon: 'shield' as const,     label: 'حمايتي',        color: '#10B981', bg: '#ECFDF5' },
];

const OFFERS = [
  { bank: 'البنك الأهلي',  abbr: 'SNB', color: '#1A3C6E', apr: '5.84٪', status: 'active' },
  { bank: 'بنك الراجحي',  abbr: 'RJH', color: '#1B6B3A', apr: '5.20٪', status: 'expired' },
];

export function HomeScreen({ onNegotiate }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {
      paddingTop: Platform.OS === 'web' ? 67 : insets.top,
    }]}>
      {/* ── Top bar ── */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.topBar}>
        <TouchableOpacity style={styles.notifBtn}>
          <Feather name="bell" size={20} color="#0F172A" />
          <View style={styles.notifDot} />
        </TouchableOpacity>
        <View style={styles.greeting}>
          <Text style={styles.greetSub}>مرحباً بك</Text>
          <Text style={styles.greetName}>محمد العمري</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>م</Text>
        </View>
      </Animated.View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Credit score card ── */}
        <Animated.View entering={FadeInDown.delay(80).duration(500)}>
          <LinearGradient
            colors={['#0F172A', '#1E293B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.scoreCard}
          >
            {/* Decorative circle */}
            <View style={styles.scoreCircleDeco} />

            <View style={styles.scoreLeft}>
              <Text style={styles.scoreCardLabel}>التقييم الائتماني</Text>
              <Text style={styles.scoreNum}>785</Text>
              <View style={styles.scoreBadge}>
                <Feather name="trending-up" size={11} color="#34D399" />
                <Text style={styles.scoreBadgeText}>ممتاز</Text>
              </View>
            </View>

            <View style={styles.scoreRight}>
              <View style={styles.scoreRightItem}>
                <Text style={styles.scoreRightLabel}>الحد الأقصى</Text>
                <Text style={styles.scoreRightVal}>٢٠٠,٠٠٠ ر.س</Text>
              </View>
              <View style={styles.scoreRightDivider} />
              <View style={styles.scoreRightItem}>
                <Text style={styles.scoreRightLabel}>أفضل APR متاح</Text>
                <Text style={[styles.scoreRightVal, { color: '#34D399' }]}>٣.١٢٪</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Negotiate CTA ── */}
        <Animated.View entering={FadeInDown.delay(180).duration(500)}>
          <TouchableOpacity onPress={onNegotiate} activeOpacity={0.88} style={styles.negotiateShadow}>
            <LinearGradient
              colors={['#34D399', '#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.negotiateCard}
            >
              {/* Background arc */}
              <View style={styles.negotiateArc} />

              <View style={styles.negotiateLeft}>
                <View style={styles.negotiateIconBox}>
                  <Feather name="zap" size={22} color="#10B981" />
                </View>
              </View>

              <View style={styles.negotiateText}>
                <Text style={styles.negotiateTitle}>فاوض مع الذكاء الاصطناعي</Text>
                <Text style={styles.negotiateSub}>
                  دع البنوك تتنافس على أفضل نسبة فائدة لقرضك — مجاناً
                </Text>
              </View>

              <Feather name="chevron-left" size={20} color="rgba(255,255,255,0.7)" />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Quick actions ── */}
        <Animated.View entering={FadeInDown.delay(260).duration(500)}>
          <Text style={styles.sectionTitle}>الخدمات</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.id}
                activeOpacity={0.75}
                style={styles.actionItem}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.bg }]}>
                  <Feather name={action.icon} size={22} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* ── Recent offers ── */}
        <Animated.View entering={FadeInDown.delay(340).duration(500)}>
          <View style={styles.sectionRow}>
            <TouchableOpacity>
              <Text style={styles.sectionLink}>عرض الكل</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>آخر العروض</Text>
          </View>

          {OFFERS.map((offer, i) => (
            <View key={i} style={styles.offerRow}>
              <View style={styles.offerLeft}>
                <Text style={[styles.offerApr, offer.status === 'expired' && styles.offerAprExpired]}>
                  {offer.apr}
                </Text>
                <View style={[
                  styles.offerStatusChip,
                  offer.status === 'active'
                    ? styles.offerStatusActive
                    : styles.offerStatusExpired,
                ]}>
                  <Text style={[
                    styles.offerStatusText,
                    offer.status === 'active'
                      ? styles.offerStatusTextActive
                      : styles.offerStatusTextExpired,
                  ]}>
                    {offer.status === 'active' ? 'ساري' : 'منتهي'}
                  </Text>
                </View>
              </View>

              <View style={styles.offerMiddle}>
                <Text style={styles.offerBank}>{offer.bank}</Text>
                <Text style={styles.offerDate}>يونيو ٢٠٢٦</Text>
              </View>

              <View style={[styles.offerAvatar, { backgroundColor: offer.color }]}>
                <Text style={styles.offerAbbr}>{offer.abbr}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* ── Tip card ── */}
        <Animated.View entering={FadeInDown.delay(420).duration(500)} style={styles.tipCard}>
          <Feather name="info" size={16} color="#3B82F6" />
          <Text style={styles.tipText}>
            التقييم الائتماني 785+ يتيح لك الحصول على أفضل عروض السوق. حافظ على دفع الأقساط في موعدها.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  // Top bar
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#F8FAFC',
  },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#10B981',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 17, color: '#fff' },
  greeting: { alignItems: 'center', gap: 1 },
  greetSub: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8' },
  greetName: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 16, color: '#0F172A' },
  notifBtn: { position: 'relative', padding: 4 },
  notifDot: {
    position: 'absolute', top: 4, right: 4,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#EF4444', borderWidth: 1.5, borderColor: '#F8FAFC',
  },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, gap: 16 },

  // Score card
  scoreCard: {
    borderRadius: 24, padding: 22,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    overflow: 'hidden',
    gap: 16,
  },
  scoreCircleDeco: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.03)', top: -60, left: -60,
  },
  scoreLeft: { alignItems: 'flex-end', gap: 4 },
  scoreCardLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.55)' },
  scoreNum: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 52, color: '#FFFFFF', lineHeight: 60 },
  scoreBadge: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(52,211,153,0.15)', borderRadius: 12,
    paddingHorizontal: 9, paddingVertical: 3,
    borderWidth: 1, borderColor: 'rgba(52,211,153,0.3)',
  },
  scoreBadgeText: { fontFamily: 'Tajawal_700Bold', fontSize: 11, color: '#34D399' },
  scoreRight: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14, padding: 12, gap: 10,
  },
  scoreRightItem: { gap: 3 },
  scoreRightLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.45)', textAlign: 'left' },
  scoreRightVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 16, color: '#FFFFFF', textAlign: 'left' },
  scoreRightDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)' },

  // Negotiate CTA
  negotiateShadow: {
    borderRadius: 22,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28, shadowRadius: 20, elevation: 10,
  },
  negotiateCard: {
    borderRadius: 22, padding: 18,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 14, overflow: 'hidden',
  },
  negotiateArc: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -70, right: -50,
  },
  negotiateLeft: {},
  negotiateIconBox: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  negotiateText: { flex: 1, alignItems: 'flex-end', gap: 4 },
  negotiateTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 16, color: '#fff', textAlign: 'right' },
  negotiateSub: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.8)', textAlign: 'right', lineHeight: 18 },

  // Quick actions
  sectionTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 15, color: '#0F172A', textAlign: 'right', marginBottom: 12 },
  actionsGrid: {
    flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12,
  },
  actionItem: {
    width: (width - 40 - 36) / 4,
    alignItems: 'center', gap: 8,
  },
  actionIcon: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  actionLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#475569', textAlign: 'center' },

  // Recent offers
  sectionRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLink: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#10B981' },
  offerRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12,
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  offerAvatar: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  offerAbbr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 12, color: '#fff' },
  offerMiddle: { flex: 1, alignItems: 'flex-end', gap: 3 },
  offerBank: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  offerDate: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8' },
  offerLeft: { alignItems: 'flex-start', gap: 5 },
  offerApr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 18, color: '#0F172A' },
  offerAprExpired: { color: '#94A3B8' },
  offerStatusChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  offerStatusActive: { backgroundColor: '#ECFDF5' },
  offerStatusExpired: { backgroundColor: '#F1F5F9' },
  offerStatusText: { fontFamily: 'Tajawal_700Bold', fontSize: 11 },
  offerStatusTextActive: { color: '#059669' },
  offerStatusTextExpired: { color: '#94A3B8' },

  // Tip
  tipCard: {
    flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: '#BFDBFE',
  },
  tipText: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#1D4ED8', flex: 1, textAlign: 'right', lineHeight: 20 },
});
