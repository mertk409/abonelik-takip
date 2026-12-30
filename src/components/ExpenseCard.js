// Listede her bir abonelik/gideri gösteren kart.
// onPress ve onLongPress, tıklanan kaydı parametre olarak alır. Böylece listede
// tek bir sabit (useCallback) fonksiyon verilebilir ve memo gerçekten işe yarar.

import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { getCategory, getCycleLabel } from '../constants/options';
import { convertToTRY, formatMoney } from '../utils/money';
import { daysUntil, formatShortDate, getRelativeDayLabel } from '../utils/date';

const getDueStyle = (days) => {
  if (days < 0) return { color: COLORS.danger, backgroundColor: COLORS.dangerLight };
  if (days <= 3) return { color: COLORS.warning, backgroundColor: COLORS.warningLight };
  return { color: COLORS.textMuted, backgroundColor: COLORS.background };
};

function ExpenseCard({ expense, rates, onPress, onLongPress }) {
  const category = getCategory(expense.category);
  const isActive = expense.isActive !== false;
  const daysLeft = daysUntil(expense.nextPaymentDate);
  const dueStyle = getDueStyle(daysLeft);
  const isForeign = expense.currency !== 'TRY';

  return (
    <Pressable
      onPress={() => onPress?.(expense)}
      onLongPress={onLongPress ? () => onLongPress(expense) : undefined}
      style={({ pressed }) => [styles.card, !isActive && styles.inactive, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${expense.title}, ${formatMoney(expense.amount, expense.currency)}`}
    >
      <View style={[styles.iconCircle, { backgroundColor: `${category.color}1A` }]}>
        <Ionicons name={category.icon} size={22} color={category.color} />
      </View>

      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {category.label} · {getCycleLabel(expense.billingCycle)}
        </Text>
        {isActive ? (
          <View style={[styles.badge, { backgroundColor: dueStyle.backgroundColor }]}>
            <Ionicons name="calendar-outline" size={12} color={dueStyle.color} />
            <Text style={[styles.badgeText, { color: dueStyle.color }]}>
              {formatShortDate(expense.nextPaymentDate)} · {getRelativeDayLabel(daysLeft)}
            </Text>
          </View>
        ) : (
          <View style={[styles.badge, { backgroundColor: COLORS.background }]}>
            <Text style={[styles.badgeText, { color: COLORS.textMuted }]}>Pasif</Text>
          </View>
        )}
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>{formatMoney(expense.amount, expense.currency)}</Text>
        {isForeign ? (
          <Text style={styles.converted}>
            ≈ {formatMoney(convertToTRY(expense.amount, expense.currency, rates))}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

// memo: kartın verileri değişmediyse liste yenilendiğinde tekrar çizilmez (performans)
export default memo(ExpenseCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md + 2,
    gap: SPACING.md,
    ...SHADOW,
  },
  inactive: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.8,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: FONT.medium,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT.small + 1,
    color: COLORS.textMuted,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    marginTop: 2,
  },
  badgeText: {
    fontSize: FONT.small - 1,
    fontWeight: '600',
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FONT.medium,
    fontWeight: '700',
    color: COLORS.text,
  },
  converted: {
    fontSize: FONT.small,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
