import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void; onBack?: () => void }

const BANKS = [
  { id: '1', name: 'البنك الأهلي السعودي', abbr: 'SNB', color: '#1A3C6E', accounts: 3, balance: '٢٣٤,٥٠٠ ر.س' },
  { id: '2', name: 'بنك الراجحي', abbr: 'RJH', color: '#1B6B3A', accounts: 2, balance: '١١٢,٠٠٠ ر.س' },
  { id: '3', name: 'بنك الإنماء', abbr: 'ALI', color: '#005C31', accounts: 1, balance: '٤٨,٨٠٠ ر.س' },
];

export function OpenBankingScreen({ onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    Haptics.selectionAsync();
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <View
      style={[styles.container, {
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
      }]}
    >
      {/* Nav bar */}
      {onBack && (
        <View style={styles.navBar}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Feather name="chevron-right" size={22} color="#0F172A" />
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
        </View>
      )}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Feather name="link" size={26} color="#10B981" />
          </View>
          <Text style={styles.title}>المصرفية المفتوحة</Text>
          <Text style={styles.subtitle}>
            اربط حساباتك البنكية بأمان لتحليل ملاءتك المالية والتأهل للعروض المخصّصة
          </Text>
        </View>

        {/* Security strip */}
        <View style={styles.securityStrip}>
          <Feather name="shield" size={14} color="#10B981" />
          <Text style={styles.securityText}>
            بيانات مشفّرة · لا يُخزَّن رقم الحساب · مرخّص من ساما
          </Text>
        </View>

        {/* Bank list */}
        <Text style={styles.sectionLabel}>حدد حساباتك البنكية</Text>
        {BANKS.map((bank) => {
          const isSelected = selected.includes(bank.id);
          return (
            <TouchableOpacity
              key={bank.id}
              onPress={() => toggle(bank.id)}
              activeOpacity={0.8}
              style={[
                styles.bankCard,
                isSelected && styles.bankCardSelected,
              ]}
            >
              <View style={[styles.bankAvatar, { backgroundColor: bank.color }]}>
                <Text style={styles.bankAbbr}>{bank.abbr}</Text>
              </View>

              <View style={styles.bankInfo}>
                <Text style={styles.bankName}>{bank.name}</Text>
                <Text style={styles.bankMeta}>{bank.accounts} حسابات · الرصيد {bank.balance}</Text>
              </View>

              <View style={[
                styles.checkbox,
                isSelected && styles.checkboxSelected,
              ]}>
                {isSelected && <Feather name="check" size={14} color="#fff" />}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* What we analyze */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>ما الذي نحلّله؟</Text>
          {['الراتب الشهري الصافي', 'الالتزامات والأقساط الحالية', 'نمط الإنفاق والادخار'].map((item) => (
            <View key={item} style={styles.infoRow}>
              <Feather name="check-circle" size={14} color="#10B981" />
              <Text style={styles.infoItem}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={styles.cta}>
        <TouchableOpacity
          onPress={onNext}
          activeOpacity={selected.length === 0 ? 1 : 0.85}
          style={[styles.btn, selected.length === 0 && styles.btnDisabled]}
          disabled={selected.length === 0}
        >
          <LinearGradient
            colors={selected.length > 0 ? ['#34D399', '#10B981', '#059669'] : ['#CBD5E1', '#CBD5E1']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btnGrad}
          >
            <Feather name="lock" size={17} color="#fff" />
            <Text style={styles.btnText}>
              {selected.length === 0
                ? 'اختر حساباً على الأقل'
                : `ربط ${selected.length} ${selected.length === 1 ? 'حساب' : 'حسابات'} بأمان`}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  navBar: {
    flexDirection: 'row-reverse', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center',
  },
  scroll: { padding: 20, paddingBottom: 0 },
  header: { alignItems: 'center', marginBottom: 20, gap: 10 },
  iconCircle: {
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 12, elevation: 4,
  },
  title: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 24, color: '#0F172A', textAlign: 'center' },
  subtitle: { fontFamily: 'Tajawal_400Regular', fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22 },
  securityStrip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: '#F0FDF4', borderRadius: 12, padding: 12,
    marginBottom: 20, borderWidth: 1, borderColor: '#BBF7D0',
  },
  securityText: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#059669', flex: 1, textAlign: 'right' },
  sectionLabel: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 15, color: '#0F172A', textAlign: 'right', marginBottom: 12 },
  bankCard: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 14,
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 12,
    borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 3,
  },
  bankCardSelected: { borderColor: '#10B981', backgroundColor: '#F0FDF4' },
  bankAvatar: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  bankAbbr: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 13, color: '#fff' },
  bankInfo: { flex: 1, alignItems: 'flex-end', gap: 3 },
  bankName: { fontFamily: 'IBMPlexSansArabic_600SemiBold', fontSize: 15, color: '#0F172A', textAlign: 'right' },
  bankMeta: { fontFamily: 'Tajawal_400Regular', fontSize: 12, color: '#64748B', textAlign: 'right' },
  checkbox: {
    width: 26, height: 26, borderRadius: 8,
    borderWidth: 2, borderColor: '#CBD5E1', backgroundColor: '#F8FAFC',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxSelected: { backgroundColor: '#10B981', borderColor: '#10B981' },
  infoCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2, gap: 10,
  },
  infoTitle: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 14, color: '#0F172A', textAlign: 'right' },
  infoRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  infoItem: { fontFamily: 'Tajawal_400Regular', fontSize: 13, color: '#475569' },
  cta: { padding: 20, paddingTop: 12 },
  btn: {
    borderRadius: 16,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, shadowRadius: 14, elevation: 6,
  },
  btnDisabled: { shadowOpacity: 0 },
  btnGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 17, borderRadius: 16, gap: 10,
  },
  btnText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 17, color: '#fff' },
});
