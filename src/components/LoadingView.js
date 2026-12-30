// Tam ekran yükleniyor göstergesi.

import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT, SPACING } from '../constants/theme';

export default function LoadingView({ message = 'Yükleniyor...' }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    gap: SPACING.md,
  },
  message: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
  },
});
