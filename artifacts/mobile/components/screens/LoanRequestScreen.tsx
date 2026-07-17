import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

interface Props { onBack: () => void; onNegotiate: () => void }

const AMOUNTS = ['٥٠,٠٠٠', '١٠٠,٠٠٠', '١٥٠,٠٠٠', '٢٠٠,٠٠٠'];
const DURATIONS = ['١٢ شهراً', '٢٤ شهراً', '٣٦ شهراً', '٦٠ شهراً'];
const PURPOSES = [
  { icon: 'home' as const,       label: 'شراء عقار' },
  { icon: 'car' as const,        label: 'شراء سيارة' },
  { icon: 'briefcase' as const,  label: 'تمويل تجاري' },
  { icon: 'user' as const,       label: 'استهلاكي' },
];

export function LoanRequestScreen({ onBack, onNegotiate }: Props) {
  const insets = useSafeAreaInsets();
  const [selectedAmount, setSelectedAmount] = useState('٢٠٠,٠٠٠');
  const [selectedDuration, setSelectedDuration] = useState('٦٠ شهراً');
  const [selectedPurpose, setSelectedPurpose] = useState('شراء عقار');

  return (
    <View style={[styles.container, {
      paddingTop: Platform.OS === 'web' ? 67 : insets.top,
    }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Feather name="chevron-right" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>طلب قرض</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Amount */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>مبلغ القرض (ر.س)</Text>
          <View style={styles.chipRow}>
            {AMOUNTS.map((a) => (
              <TouchableOpacity
                key={a}
                style={[styles.chip, selectedAmount === a && styles.chipActive]}
                onPress={() => setSelectedAmount(a)}
                activeOpacity={0.75}
              >
                <Text style={[styles.chipText, selectedAmount === a && styles.chipTextActive]}>{a}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>مدة السداد</Text>
          <View style={styles.chipRow}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.chip, selectedDuration === d && styles.chipActive]}
                onPress={() => setSelectedDuration(d)}
                activeOpacity={0.75}
              >
                <Text style={[styles.chipText, selectedDuration === d && styles.chipTextActive]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Purpose */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>الغرض من القرض</Text>
          <View style={styles.purposeGrid}>
            {PURPOSES.map((p) => (
              <TouchableOpacity
                key={p.label}
                style={[styles.purposeCard, selectedPurpose === p.label && styles.purposeCardActive]}
                onPress={() => setSelectedPurpose(p.label)}
                activeOpacity={0.75}
              >
                <Feather
                  name={p.icon}
                  size={22}
                  color={selectedPurpose === p.label ? '#10B981' : '#94A3B8'}
                />
                <Text style={[styles.purposeLabel, selectedPurpose === p.label && styles.purposeLabelActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Summary card */}
        <LinearGradient
          colors={['#0F172A', '#1E293B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.summaryRow}>
            <Text style={styles.summaryVal}>{selectedAmount} ر.س</Text>
            <Text style={styles.summaryLabel}>المبلغ</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryVal}>{selectedDuration}</Text>
            <Text style={styles.summaryLabel}>المدة</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryVal, { color: '#34D399' }]}>٣.١٢٪</Text>
            <Text style={styles.summaryLabel}>أفضل APR متوقع</Text>
          </View>
        </LinearGradient>

        {/* CTA */}
        <TouchableOpacity onPress={onNegotiate} activeOpacity={0.85} style={styles.btn}>
          <LinearGradient
            colors={['#34D399', '#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btnGrad}
          >
            <Feather name="zap" size={18} color="#fff" />
            <Text style={styles.btnText}>ابدأ المزاد الآن</Text>
          </LinearGradient>
        </TouchableOpacity>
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

  scroll: { padding: 20, gap: 24 },

  section: { gap: 12 },
  sectionLabel: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  chipRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0',
    backgroundColor: '#fff',
  },
  chipActive: { borderColor: '#10B981', backgroundColor: '#F0FDF4' },
  chipText: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 14, color: '#64748B' },
  chipTextActive: { color: '#10B981' },

  purposeGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12 },
  purposeCard: {
    width: '47%', borderRadius: 16, padding: 16,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#fff',
    alignItems: 'center', gap: 8,
  },
  purposeCardActive: { borderColor: '#10B981', backgroundColor: '#F0FDF4' },
  purposeLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#64748B', textAlign: 'center' },
  purposeLabelActive: { color: '#10B981', fontFamily: 'Tajawal_700Bold' },

  summaryCard: { borderRadius: 20, padding: 20, flexDirection: 'row-reverse', alignItems: 'center', gap: 0 },
  summaryRow: { flex: 1, alignItems: 'center', gap: 4 },
  summaryLabel: { fontFamily: 'Tajawal_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.45)' },
  summaryVal: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 15, color: '#fff', textAlign: 'center' },
  summaryDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.1)' },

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
});
