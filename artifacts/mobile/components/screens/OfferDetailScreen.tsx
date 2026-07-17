import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { type Offer } from './HomeScreen';

interface Props {
  offer: Offer;
  onBack: () => void;
  onAccept: () => void;
}

export function OfferDetailScreen({ offer, onBack, onAccept }: Props) {
  const insets = useSafeAreaInsets();

  const isActive = offer.status === 'active';

  return (
    <View style={[styles.container, {
      paddingTop: Platform.OS === 'web' ? 67 : insets.top,
    }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Feather name="chevron-right" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل العرض</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Bank hero card */}
        <LinearGradient
          colors={['#0F172A', '#1E293B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroCircleDeco} />
          <View style={[styles.bankAvatar, { backgroundColor: offer.color }]}>
            <Text style={styles.bankAbbr}>{offer.abbr}</Text>
          </View>
          <Text style={styles.bankName}>{offer.bank}</Text>
          <Text style={styles.heroDivider}>نسبة الفائدة السنوية</Text>
          <Text style={styles.heroApr}>{offer.apr}</Text>
          <View style={[styles.statusBadge, isActive ? styles.statusBadgeActive : styles.statusBadgeExpired]}>
            <Feather
              name={isActive ? 'check-circle' : 'clock'}
              size={12}
              color={isActive ? '#34D399' : '#94A3B8'}
            />
            <Text style={[styles.statusBadgeText, isActive ? styles.statusTextActive : styles.statusTextExpired]}>
              {isActive ? 'العرض ساري' : 'العرض منتهي'}
            </Text>
          </View>
        </LinearGradient>

        {/* Key numbers */}
        <View style={styles.numbersRow}>
          <View style={styles.numberBox}>
            <Text style={styles.numberVal}>{offer.monthlyPayment}</Text>
            <Text style={styles.numberLabel}>القسط الشهري</Text>
          </View>
          <View style={styles.numberDivider} />
          <View style={styles.numberBox}>
            <Text style={[styles.numberVal, { color: '#10B981' }]}>{offer.savings}</Text>
            <Text style={styles.numberLabel}>إجمالي التوفير</Text>
          </View>
        </View>

        {/* Loan breakdown */}
        <View style={styles.breakdownCard}>
          <Text style={styles.breakdownTitle}>تفاصيل القرض</Text>
          {[
            { label: 'مبلغ القرض', val: '٢٠٠,٠٠٠ ر.س' },
            { label: 'مدة السداد', val: '٦٠ شهراً' },
            { label: 'نسبة APR', val: offer.apr },
            { label: 'إجمالي المدفوعات', val: '٢١٦,٠٠٠ ر.س' },
            { label: 'تاريخ العرض', val: offer.date },
          ].map((row, i) => (
            <View key={i} style={[styles.breakdownRow, i > 0 && styles.breakdownRowBorder]}>
              <Text style={styles.breakdownVal}>{row.val}</Text>
              <Text style={styles.breakdownLabel}>{row.label}</Text>
            </View>
          ))}
        </View>

        {/* Comparison */}
        <View style={styles.comparisonCard}>
          <Text style={styles.comparisonTitle}>مقارنة مع السوق</Text>
          <View style={styles.comparisonBars}>
            <View style={styles.comparisonItem}>
              <View style={styles.barBg}>
                <View style={[styles.barFill, { width: '54%', backgroundColor: '#10B981' }]} />
              </View>
              <Text style={styles.barLabel}>هذا العرض {offer.apr}</Text>
            </View>
            <View style={styles.comparisonItem}>
              <View style={styles.barBg}>
                <View style={[styles.barFill, { width: '100%', backgroundColor: '#CBD5E1' }]} />
              </View>
              <Text style={styles.barLabel}>متوسط السوق ٥.٨٤٪</Text>
            </View>
          </View>
        </View>

        {/* Bank features */}
        <View style={styles.featuresCard}>
          <Text style={styles.featuresTitle}>مميزات العرض</Text>
          {[
            'بدون رسوم إدارية',
            'سداد مبكر بدون غرامة',
            'تحويل الراتب غير مشترط',
            'قرار فوري خلال ٢٤ ساعة',
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Feather name="check-circle" size={16} color="#10B981" />
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* CTA */}
      {isActive && (
        <View style={[styles.cta, { paddingBottom: Platform.OS === 'web' ? 20 : insets.bottom + 8 }]}>
          <TouchableOpacity onPress={onAccept} activeOpacity={0.85} style={styles.acceptBtn}>
            <LinearGradient
              colors={['#34D399', '#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.acceptGrad}
            >
              <Feather name="check" size={18} color="#fff" />
              <Text style={styles.acceptText}>قبول العرض</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 18, color: '#0F172A' },

  scroll: { padding: 20, gap: 16 },

  heroCard: {
    borderRadius: 24, padding: 28,
    alignItems: 'center', gap: 10, overflow: 'hidden',
  },
  heroCircleDeco: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.03)', top: -80, left: -60,
  },
  bankAvatar: {
    width: 60, height: 60, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  bankAbbr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 16, color: '#fff' },
  bankName: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 18, color: '#fff', textAlign: 'center' },
  heroDivider: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 },
  heroApr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 48, color: '#34D399', lineHeight: 56 },
  statusBadge: {
    flexDirection: 'row-reverse', gap: 5, alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  statusBadgeActive: { backgroundColor: 'rgba(52,211,153,0.15)' },
  statusBadgeExpired: { backgroundColor: 'rgba(148,163,184,0.15)' },
  statusBadgeText: { fontFamily: 'Tajawal_700Bold', fontSize: 12 },
  statusTextActive: { color: '#34D399' },
  statusTextExpired: { color: '#94A3B8' },

  numbersRow: {
    flexDirection: 'row-reverse', backgroundColor: '#fff', borderRadius: 18,
    padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  numberBox: { flex: 1, alignItems: 'center', gap: 4 },
  numberDivider: { width: 1, backgroundColor: '#F1F5F9' },
  numberVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 18, color: '#0F172A' },
  numberLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8' },

  breakdownCard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2, gap: 0,
  },
  breakdownTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'right', marginBottom: 12 },
  breakdownRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  breakdownRowBorder: { borderTopWidth: 1, borderTopColor: '#F8FAFC' },
  breakdownLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#64748B' },
  breakdownVal: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 13, color: '#0F172A' },

  comparisonCard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2, gap: 14,
  },
  comparisonTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  comparisonBars: { gap: 12 },
  comparisonItem: { gap: 6 },
  barBg: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#64748B', textAlign: 'right' },

  featuresCard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2, gap: 12,
  },
  featuresTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  featureRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  featureText: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#475569', flex: 1, textAlign: 'right' },

  cta: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: '#F8FAFC' },
  acceptBtn: {
    borderRadius: 16,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 14, elevation: 6,
  },
  acceptGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 17, borderRadius: 16, gap: 10,
  },
  acceptText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 17, color: '#fff' },
});
