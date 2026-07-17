import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { type Offer } from './HomeScreen';

interface Props {
  onBack: () => void;
  onOfferDetail: (offer: Offer) => void;
}

const ALL_OFFERS: Offer[] = [
  {
    bank: 'البنك الأهلي السعودي', abbr: 'SNB', color: '#1A3C6E',
    apr: '٣.١٢٪', monthlyPayment: '٣,٦٠٠ ر.س', savings: '١٤,٦٠٠ ر.س',
    status: 'active', date: 'يوليو ٢٠٢٦',
  },
  {
    bank: 'بنك الراجحي', abbr: 'RJH', color: '#1B6B3A',
    apr: '٣.٤٥٪', monthlyPayment: '٣,٦٦٢ ر.س', savings: '١٢,٨٠٠ ر.س',
    status: 'active', date: 'يوليو ٢٠٢٦',
  },
  {
    bank: 'بنك الإنماء', abbr: 'ANB', color: '#005C31',
    apr: '٣.٩٠٪', monthlyPayment: '٣,٧٤٧ ر.س', savings: '١١,٢٠٠ ر.س',
    status: 'expired', date: 'يونيو ٢٠٢٦',
  },
  {
    bank: 'البنك العربي الوطني', abbr: 'ANB', color: '#8B1A1A',
    apr: '٤.١٠٪', monthlyPayment: '٣,٧٨٥ ر.س', savings: '١٠,٤٠٠ ر.س',
    status: 'expired', date: 'يونيو ٢٠٢٦',
  },
  {
    bank: 'بنك الجزيرة', abbr: 'BOJ', color: '#1A3A6E',
    apr: '٤.٥٠٪', monthlyPayment: '٣,٨٦١ ر.س', savings: '٩,٢٠٠ ر.س',
    status: 'expired', date: 'مايو ٢٠٢٦',
  },
];

type Filter = 'all' | 'active' | 'expired';

export function OffersHistoryScreen({ onBack, onOfferDetail }: Props) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = filter === 'all' ? ALL_OFFERS : ALL_OFFERS.filter((o) => o.status === filter);

  return (
    <View style={[styles.container, {
      paddingTop: Platform.OS === 'web' ? 67 : insets.top,
    }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Feather name="chevron-right" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>سجل العروض</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {([
          { key: 'all', label: 'الكل' },
          { key: 'active', label: 'سارية' },
          { key: 'expired', label: 'منتهية' },
        ] as { key: Filter; label: string }[]).map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.75}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{ALL_OFFERS.filter((o) => o.status === 'active').length}</Text>
          <Text style={styles.statLabel}>عرض ساري</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMid]}>
          <Text style={[styles.statNum, { color: '#10B981' }]}>٣.١٢٪</Text>
          <Text style={styles.statLabel}>أفضل APR</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>٥</Text>
          <Text style={styles.statLabel}>بنك شارك</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((offer, i) => (
          <TouchableOpacity
            key={i}
            style={styles.offerCard}
            activeOpacity={0.78}
            onPress={() => onOfferDetail(offer)}
          >
            {/* Bank row */}
            <View style={styles.offerTop}>
              <View style={styles.offerLeft}>
                <Text style={[styles.offerApr, offer.status === 'expired' && styles.aprExpired]}>
                  {offer.apr}
                </Text>
                <View style={[
                  styles.statusChip,
                  offer.status === 'active' ? styles.statusActive : styles.statusExpired,
                ]}>
                  <Text style={[
                    styles.statusText,
                    offer.status === 'active' ? styles.statusTextActive : styles.statusTextExpired,
                  ]}>
                    {offer.status === 'active' ? 'ساري' : 'منتهي'}
                  </Text>
                </View>
              </View>
              <View style={styles.offerMid}>
                <Text style={styles.offerBank}>{offer.bank}</Text>
                <Text style={styles.offerDate}>{offer.date}</Text>
              </View>
              <View style={[styles.avatar, { backgroundColor: offer.color }]}>
                <Text style={styles.avatarText}>{offer.abbr}</Text>
              </View>
            </View>

            {/* Details row */}
            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailVal}>{offer.monthlyPayment}</Text>
                <Text style={styles.detailLabel}>القسط الشهري</Text>
              </View>
              <View style={styles.detailDivider} />
              <View style={styles.detailItem}>
                <Text style={[styles.detailVal, { color: '#10B981' }]}>{offer.savings}</Text>
                <Text style={styles.detailLabel}>التوفير</Text>
              </View>
              <View style={styles.detailDivider} />
              <View style={styles.detailItem}>
                <Feather name="chevron-left" size={16} color="#94A3B8" />
                <Text style={styles.detailLabel}>التفاصيل</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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

  filterRow: {
    flexDirection: 'row-reverse', gap: 8,
    paddingHorizontal: 20, paddingVertical: 14,
  },
  filterTab: {
    flex: 1, paddingVertical: 9, borderRadius: 10,
    alignItems: 'center', backgroundColor: '#F1F5F9',
  },
  filterTabActive: { backgroundColor: '#0F172A' },
  filterText: { fontFamily: 'Tajawal_700Bold', fontSize: 13, color: '#64748B' },
  filterTextActive: { color: '#fff' },

  statsRow: {
    flexDirection: 'row-reverse', marginHorizontal: 20, marginBottom: 16,
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statBox: { flex: 1, alignItems: 'center', gap: 3 },
  statBoxMid: {
    borderLeftWidth: 1, borderRightWidth: 1,
    borderColor: '#F1F5F9',
  },
  statNum: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 20, color: '#0F172A' },
  statLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8' },

  scroll: { paddingHorizontal: 20, gap: 12 },

  offerCard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 3,
    gap: 14,
  },
  offerTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 12, color: '#fff' },
  offerMid: { flex: 1, alignItems: 'flex-end', gap: 3 },
  offerBank: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  offerDate: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#94A3B8' },
  offerLeft: { alignItems: 'flex-start', gap: 5 },
  offerApr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 20, color: '#0F172A' },
  aprExpired: { color: '#94A3B8' },
  statusChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  statusActive: { backgroundColor: '#ECFDF5' },
  statusExpired: { backgroundColor: '#F1F5F9' },
  statusText: { fontFamily: 'Tajawal_700Bold', fontSize: 11 },
  statusTextActive: { color: '#059669' },
  statusTextExpired: { color: '#94A3B8' },

  detailsRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12,
  },
  detailItem: { flex: 1, alignItems: 'center', gap: 3 },
  detailDivider: { width: 1, height: 30, backgroundColor: '#E2E8F0' },
  detailVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A' },
  detailLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: '#94A3B8' },
});
