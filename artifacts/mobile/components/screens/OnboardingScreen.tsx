import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, Platform, NativeSyntheticEvent, NativeScrollEvent,
} from 'react-native';
import Animated, { FadeIn, useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

const { width } = Dimensions.get('window');

const cards = [
  {
    id: '1',
    icon: 'shield' as const,
    color: '#00C896',
    bgColor: '#E0F5ED',
    title: 'اكشف قوّتك الائتمانية',
    subtitle: 'ربط بياناتك البنكية بأمان عبر بنية الخدمات المصرفية المفتوحة، دون مشاركة كلمات المرور.',
    highlight: 'بيانات موثّقة',
  },
  {
    id: '2',
    icon: 'trending-down' as const,
    color: '#DCA73E',
    bgColor: '#FBF0D4',
    title: 'البنوك تتنافس من أجلك',
    subtitle: 'في المزاد العكسي المباشر، تتسابق البنوك على تخفيض نسبة الفائدة لكسب ودّك — لا العكس.',
    highlight: 'مزاد عكسي',
  },
  {
    id: '3',
    icon: 'check-circle' as const,
    color: '#3B9EDB',
    bgColor: '#E0F0F9',
    title: 'أفضل قرض، بأقل جهد',
    subtitle: 'وفّر الآلاف سنوياً من خلال السماح للبنوك بالتنافس، واقبل أفضل عرض في دقائق، لا أسابيع.',
    highlight: 'وفّر أكثر',
  },
];

export function OnboardingScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(idx);
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (activeIndex < cards.length - 1) {
      flatRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      onNext();
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onNext();
  };

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[
        styles.container,
        {
          paddingTop: Platform.OS === 'web' ? 67 : insets.top,
          paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} activeOpacity={0.7} style={styles.skipBtn}>
          <Text style={styles.skipText}>تخطّى</Text>
        </TouchableOpacity>
        <View style={styles.logoSmall}>
          <LinearGradient colors={['#F0C040', '#DCA73E']} style={styles.logoSmallGrad}>
            <Text style={styles.logoSmallLetter}>ق</Text>
          </LinearGradient>
        </View>
      </View>

      {/* Cards */}
      <FlatList
        ref={flatRef}
        data={cards}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.flatList}
        contentContainerStyle={styles.flatListContent}
        renderItem={({ item }) => (
          <View style={[styles.cardWrapper, { width }]}>
            <View style={styles.card}>
              {/* Icon circle */}
              <View style={[styles.iconCircle, { backgroundColor: item.bgColor }]}>
                <Feather name={item.icon} size={36} color={item.color} />
              </View>

              {/* Highlight pill */}
              <View style={[styles.highlightPill, { backgroundColor: item.bgColor }]}>
                <Text style={[styles.highlightText, { color: item.color }]}>{item.highlight}</Text>
              </View>

              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>

              {/* Decorative corner */}
              <View style={[styles.cardCorner, { backgroundColor: item.bgColor }]} />
            </View>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dotsRow}>
        {cards.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === activeIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      {/* CTA Button */}
      <View style={styles.ctaArea}>
        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.85}
          style={styles.ctaBtn}
        >
          <LinearGradient
            colors={['#00D4A4', '#00C896', '#00A87A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaBtnText}>
              {activeIndex < cards.length - 1 ? 'التالي' : 'ابدأ الآن'}
            </Text>
            <Feather
              name={activeIndex < cards.length - 1 ? 'arrow-left' : 'check'}
              size={20}
              color="#fff"
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5FAF7' },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  skipBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  skipText: { fontFamily: 'Cairo_400Regular', fontSize: 14, color: '#6B9E87' },
  logoSmall: { width: 36, height: 36, borderRadius: 18 },
  logoSmallGrad: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  logoSmallLetter: { fontFamily: 'Cairo_700Bold', fontSize: 18, color: '#0D2D1F', lineHeight: 24 },
  flatList: { flex: 1 },
  flatListContent: {},
  cardWrapper: { paddingHorizontal: 24, justifyContent: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 36,
    alignItems: 'center',
    shadowColor: '#00C896',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  iconCircle: {
    width: 88, height: 88, borderRadius: 44,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  highlightPill: {
    paddingHorizontal: 14, paddingVertical: 5,
    borderRadius: 20, marginBottom: 16,
  },
  highlightText: { fontFamily: 'Cairo_600SemiBold', fontSize: 13 },
  cardTitle: {
    fontFamily: 'Cairo_700Bold', fontSize: 24, color: '#0D1F17',
    textAlign: 'center', marginBottom: 14, lineHeight: 36,
  },
  cardSubtitle: {
    fontFamily: 'Cairo_400Regular', fontSize: 15, color: '#6B9E87',
    textAlign: 'center', lineHeight: 26,
  },
  cardCorner: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    bottom: -30, left: -30, opacity: 0.4,
  },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    gap: 8, paddingVertical: 20,
  },
  dot: { height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: '#00C896', width: 24 },
  dotInactive: { backgroundColor: '#D4EDE2', width: 6 },
  ctaArea: { paddingHorizontal: 24, paddingBottom: 16 },
  ctaBtn: {
    borderRadius: 18,
    shadowColor: '#00C896', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  ctaGradient: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, borderRadius: 18, gap: 10,
  },
  ctaBtnText: { fontFamily: 'Cairo_700Bold', fontSize: 18, color: '#FFFFFF' },
});
