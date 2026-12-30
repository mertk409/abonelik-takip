// Kategorilere göre aylık harcama dağılımı (yüzde çubuklarıyla).

import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT, RADIUS, SPACING } from '../constants/theme';
import { getCategory } from '../constants/options';
import { formatMoney } from '../utils/money';

export default function CategoryBreakdown({ items }) {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const category = getCategory(item.category);
        return (
          <View key={item.category} style={styles.row}>
            <View style={styles.rowHeader}>
              <View style={[styles.dot, { backgroundColor: category.color }]} />
              <Text style={styles.label} numberOfLines={1}>
                {category.label}
              </Text>
              <Text style={styles.amount}>{formatMoney(item.total)}</Text>
              <Text style={styles.percent}>%{Math.round(item.percent)}</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.max(item.percent, 2)}%`, backgroundColor: category.color },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md + 2,
  },
  row: {
    gap: SPACING.xs + 2,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    flex: 1,
    fontSize: FONT.body,
    color: COLORS.text,
  },
  amount: {
    fontSize: FONT.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  percent: {
    width: 40,
    textAlign: 'right',
    fontSize: FONT.small + 1,
    color: COLORS.textMuted,
  },
  track: {
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
});
