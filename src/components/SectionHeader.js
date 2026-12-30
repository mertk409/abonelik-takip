// Bölüm başlığı (ör. "Yaklaşan Ödemeler") ve isteğe bağlı sağ taraf metni/aksiyonu.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT, SPACING } from '../constants/theme';

export default function SectionHeader({ title, rightText, onRightPress }) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {rightText ? (
        <Pressable onPress={onRightPress} disabled={!onRightPress} hitSlop={8}>
          <Text style={[styles.right, onRightPress && styles.link]}>{rightText}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT.large,
    fontWeight: '700',
    color: COLORS.text,
  },
  right: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  link: {
    color: COLORS.primary,
  },
});
