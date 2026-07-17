import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

interface Props { onNext: () => void }

const slides = [
  {
    id: '1',
    icon: 'link' as const,
    title: 'المصرفية المفتوحة',
    subtitle: 'اربط حساباتك البنكية بأمان تام عبر بنية تحتية مرخّصة من ساما',
    accent: '#10B981',
    bg: '#F0FDF4',
    border: '#BBF7D0',
  },
  {
    id: '2',
    icon: 'bar-chart-2' as const,
    title: 'مزاد عكسي حقيقي',
    subtitle: 'البنوك تتنافس على تقديم أفضل نسبة فائدة لقرضك — في الوقت الفعلي',
    accent: '#3B82F6',
    bg: '#EFF6FF',
    border: '#BFDBFE',
  },
  {
    id: '3',
    icon: 'trending-down' as const,
    title: 'وفّر آلاف الريالات',
    subtitle: 'قرار واحد بالمقارنة يمكن أن يوفّر لك أكثر من ١٥,٠٠٠ ريال على مدة قرضك',
    accent: '#F59E0B',
    bg: '#FFFBEB',
    border: '#FDE68A',
  },
];

export function OnboardingScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(0);

  const slide = slides[current];

  const goNext = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      onNext();
    }
  };

  return (
    <View
      style={[styles.container, {
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
      }]}
    >
      {/* Slide content */}
      <View style={styles.slideArea}>
        <View style={[styles.iconCircle, { backgroundColor: slide.bg, borderColor: slide.border }]}>
          <Feather name={slide.icon} size={52} color={slide.accent} />
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
      </View>

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.dot,
              i === current && styles.dotActive,
              i === current && { backgroundColor: slide.accent },
            ]}
          />
        ))}
      </View>

      {/* CTA */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={goNext} activeOpacity={0.85} style={styles.nextBtn}>
          <LinearGradient
            colors={['#34D399', '#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextGrad}
          >
            <Text style={styles.nextText}>
              {current < slides.length - 1 ? 'التالي' : 'ابدأ الآن'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {current < slides.length - 1 && (
          <TouchableOpacity onPress={onNext} style={styles.skipBtn}>
            <Text style={styles.skipText}>تخطي</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  slideArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 40,
  },
  iconCircle: {
    width: 148, height: 148, borderRadius: 74,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 40,
    borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06, shadowRadius: 20, elevation: 4,
  },
  title: {
    fontFamily: 'IBMPlexSansArabic_700Bold',
    fontSize: 30, textAlign: 'center', marginBottom: 16,
    color: '#0F172A',
  },
  subtitle: {
    fontFamily: 'Tajawal_400Regular',
    fontSize: 16, color: '#64748B',
    textAlign: 'center', lineHeight: 28,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 28 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E2E8F0' },
  dotActive: { width: 28, borderRadius: 4 },
  actions: { paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
  nextBtn: {
    borderRadius: 16,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 14, elevation: 6,
  },
  nextGrad: { paddingVertical: 17, borderRadius: 16, alignItems: 'center' },
  nextText: { fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 17, color: '#FFFFFF' },
  skipBtn: { alignItems: 'center', paddingVertical: 12 },
  skipText: { fontFamily: 'Tajawal_400Regular', fontSize: 15, color: '#94A3B8' },
});
