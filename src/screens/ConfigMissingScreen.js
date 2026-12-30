// Firebase ayarları doldurulmadıysa gösterilen uyarı ekranı (kurulum hatasını hemen fark etmek için).

import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, RADIUS, SPACING } from '../constants/theme';

const STEPS = [
  'console.firebase.google.com adresinde yeni bir proje oluştur.',
  'Authentication → Sign-in method → "E-posta/Şifre"yi etkinleştir.',
  'Firestore Database → Veritabanı oluştur.',
  'Proje ayarları → Web uygulaması ekle (</>) → firebaseConfig değerlerini kopyala.',
  'src/config/firebaseConfig.js dosyasına yapıştır ve kaydet.',
];

export default function ConfigMissingScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Ionicons name="construct-outline" size={56} color={COLORS.warning} />
        <Text style={styles.title}>Firebase ayarları eksik</Text>
        <Text style={styles.subtitle}>Uygulamanın çalışması için şu adımları tamamla:</Text>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  title: {
    fontSize: FONT.title,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.lg,
  },
  subtitle: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignSelf: 'stretch',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '700',
    overflow: 'hidden',
  },
  stepText: {
    flex: 1,
    fontSize: FONT.body,
    color: COLORS.text,
    lineHeight: 20,
  },
});
