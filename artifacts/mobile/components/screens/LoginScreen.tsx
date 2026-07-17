import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props { onNext: () => void }

export function LoginScreen({ onNext }: Props) {
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'done'>('idle');

  const startScan = () => {
    setPhase('scanning');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      setPhase('done');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(onNext, 900);
    }, 1600);
  };

  return (
    <View
      style={[styles.container, {
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom,
      }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>تسجيل الدخول</Text>
        <Text style={styles.headerSub}>استخدم Face ID للدخول إلى حسابك</Text>
      </View>

      {/* Face ID Card */}
      <View style={styles.card}>
        {/* Face circle */}
        <View style={styles.faceArea}>
          <View style={[
            styles.faceRing,
            phase === 'scanning' && styles.faceRingScanning,
            phase === 'done' && styles.faceRingDone,
          ]}>
            <LinearGradient
              colors={
                phase === 'done'
                  ? ['#34D399', '#10B981']
                  : phase === 'scanning'
                  ? ['#D1FAE5', '#A7F3D0']
                  : ['#F1F5F9', '#E2E8F0']
              }
              style={styles.faceGrad}
            >
              {phase === 'done' ? (
                <Feather name="check" size={42} color="#fff" />
              ) : (
                <Feather
                  name="camera"
                  size={40}
                  color={phase === 'scanning' ? '#10B981' : '#94A3B8'}
                />
              )}
            </LinearGradient>
          </View>
        </View>

        <Text style={styles.faceLabel}>
          {phase === 'idle'
            ? 'انظر إلى الكاميرا'
            : phase === 'scanning'
            ? 'جارٍ التحقق...'
            : 'تم التحقق ✓'}
        </Text>

        {phase === 'scanning' && (
          <View style={styles.progressBar}>
            <View style={styles.progressFill} />
          </View>
        )}
      </View>

      {/* Spacer */}
      <View style={{ flex: 1 }} />

      {/* CTA */}
      <View style={styles.bottom}>
        {phase === 'idle' && (
          <TouchableOpacity onPress={startScan} activeOpacity={0.85} style={styles.btn}>
            <LinearGradient
              colors={['#34D399', '#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGrad}
            >
              <Feather name="camera" size={18} color="#fff" />
              <Text style={styles.btnText}>تسجيل الدخول بـ Face ID</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <Text style={styles.legal}>
          بالمتابعة توافق على شروط الخدمة وسياسة الخصوصية
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header: {
    paddingHorizontal: 28, paddingTop: 32, paddingBottom: 28,
    alignItems: 'center', gap: 8,
  },
  headerTitle: {
    fontFamily: 'IBMPlexSansArabic_700Bold',
    fontSize: 30, color: '#0F172A', textAlign: 'center',
  },
  headerSub: {
    fontFamily: 'Tajawal_400Regular',
    fontSize: 15, color: '#64748B', textAlign: 'center',
  },

  card: {
    marginHorizontal: 24, borderRadius: 28,
    backgroundColor: '#FFFFFF', padding: 36,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06, shadowRadius: 24, elevation: 6,
    alignItems: 'center', gap: 20,
  },

  faceArea: { alignItems: 'center', justifyContent: 'center' },
  faceRing: {
    width: 140, height: 140, borderRadius: 70,
    borderWidth: 3, borderColor: '#E2E8F0',
    alignItems: 'center', justifyContent: 'center',
    padding: 10,
  },
  faceRingScanning: { borderColor: '#10B981' },
  faceRingDone: { borderColor: '#10B981' },
  faceGrad: {
    width: 110, height: 110, borderRadius: 55,
    alignItems: 'center', justifyContent: 'center',
  },

  faceLabel: {
    fontFamily: 'Tajawal_700Bold', fontSize: 16,
    color: '#0F172A', textAlign: 'center',
  },

  progressBar: {
    width: '100%', height: 4, backgroundColor: '#E2E8F0',
    borderRadius: 2, overflow: 'hidden',
  },
  progressFill: {
    width: '65%', height: '100%',
    backgroundColor: '#10B981', borderRadius: 2,
  },

  bottom: {
    paddingHorizontal: 24, paddingBottom: 12, gap: 14,
  },
  btn: {
    borderRadius: 16,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 14, elevation: 6,
  },
  btnGrad: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 17, borderRadius: 16, gap: 10,
  },
  btnText: {
    fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 17, color: '#fff',
  },
  legal: {
    fontFamily: 'Tajawal_400Regular', fontSize: 11,
    color: '#94A3B8', textAlign: 'center',
  },
});
