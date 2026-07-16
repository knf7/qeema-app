import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, Dimensions, Platform,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

interface Props { onNext: () => void }

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'link' as const,
    title: 'المصرفية المفتوحة',
    subtitle: 'اربط حساباتك البنكية بأمان تام عبر بنية تحتية مشفّرة ومرخّصة من ساما',
    accent: '#10B981',
    bg: '#F0FDF4',
  },
  {
    id: '2',
    icon: 'bar-chart-2' as const,
    title: 'مزاد عكسي حقيقي',
    subtitle: 'البنوك تتنافس على تقديم أفضل نسبة فائدة لقرضك — في الوقت الفعلي',
    accent: '#3B82F6',
    bg: '#EFF6FF',
  },
  {
    id: '3',
    icon: 'trending-down' as const,
    title: 'وفّر آلاف الريالات',
    subtitle: 'قرار واحد بالمقارنة يمكن أن يوفّر لك أكثر من 15,000 ريال على مدة قرضك',
    accent: '#F59E0B',
    bg: '#FFFBEB',
  },
];

export function OnboardingScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const goNext = () => {
    if (current < slides.length - 1) {
      const next = current + 1;
      flatRef.current?.scrollToIndex({ index: next, animated: true });
      setCurrent(next);
    } else {
      onNext();
    }
  };

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.container, {
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
      }]}
    >
      <FlatList
        ref={flatRef}
        data={slides}
        keyExtractor={(i) => i.id}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={[styles.iconCircle, { backgroundColor: item.bg, borderColor: `${item.accent}33` }]}>
              <Feather name={item.icon} size={48} color={item.accent} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === current && styles.dotActive,
              i === current && { backgroundColor: slides[current].accent },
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 60,
  },
  iconCircle: {
    width: 140, height: 140, borderRadius: 70,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 36,
    borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06, shadowRadius: 20, elevation: 4,
  },
  title: {
    fontFamily: 'IBMPlexSansArabic_700Bold',
    fontSize: 28, textAlign: 'center', marginBottom: 16,
    color: '#0F172A',
  },
  subtitle: {
    fontFamily: 'Tajawal_400Regular',
    fontSize: 16, color: '#64748B',
    textAlign: 'center', lineHeight: 26,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E2E8F0' },
  dotActive: { width: 24, borderRadius: 4 },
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
