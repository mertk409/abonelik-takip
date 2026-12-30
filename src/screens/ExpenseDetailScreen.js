// Detay ekranı: kaydın tüm bilgileri, ödeme geçmişi, "Ödendi" işaretleme, düzenleme ve silme.

import { useLayoutEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../context/ExpenseContext';
import AppButton from '../components/AppButton';
import EmptyState from '../components/EmptyState';
import { getCategory, getCycleLabel, getTypeLabel } from '../constants/options';
import { convertToTRY, formatMoney, toMonthlyAmount } from '../utils/money';
import { daysUntil, formatDate, getRelativeDayLabel } from '../utils/date';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { COLORS, FONT, RADIUS, SHADOW, SPACING } from '../constants/theme';

function InfoRow({ icon, label, value, valueColor }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={COLORS.textMuted} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, valueColor && { color: valueColor }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

export default function ExpenseDetailScreen({ navigation, route }) {
  const { expenseId } = route.params;
  const { getExpenseById, deleteExpense, markAsPaid, rates } = useExpenses();
  const expense = getExpenseById(expenseId);

  const insets = useSafeAreaInsets(); // alt sistem çubuğu payı
  const [payingLoading, setPayingLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const goToEdit = () => navigation.navigate('ExpenseForm', { expenseId });

  // Başlığa kaydın adını ve sağ üste düzenle butonunu ekle
  const headerTitle = expense?.title;
  useLayoutEffect(() => {
    navigation.setOptions({
      title: headerTitle ?? 'Detay',
      headerRight: headerTitle
        ? () => (
            <Pressable
              onPress={() => navigation.navigate('ExpenseForm', { expenseId })}
              hitSlop={10}
              accessibilityLabel="Düzenle"
            >
              <Ionicons name="create-outline" size={24} color={COLORS.primary} />
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, expenseId, headerTitle]);

  if (!expense) {
    return (
      <View style={styles.screen}>
        <EmptyState icon="alert-circle-outline" title="Kayıt bulunamadı" message="Bu kayıt silinmiş olabilir." />
      </View>
    );
  }

  const category = getCategory(expense.category);
  const isActive = expense.isActive !== false;
  const daysLeft = daysUntil(expense.nextPaymentDate);
  const isForeign = expense.currency !== 'TRY';
  const amountTRY = convertToTRY(expense.amount, expense.currency, rates);
  const monthlyTRY = convertToTRY(toMonthlyAmount(expense.amount, expense.billingCycle), expense.currency, rates);
  const dueColor = daysLeft < 0 ? COLORS.danger : daysLeft <= 3 ? COLORS.warning : COLORS.text;

  const handleMarkAsPaid = () => {
    Alert.alert(
      'Ödendi olarak işaretle',
      `${formatDate(expense.nextPaymentDate)} tarihli ödeme yapıldı mı? Sonraki ödeme tarihi bir ${
        expense.billingCycle === 'yearly' ? 'yıl' : 'ay'
      } ileri alınacak.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Evet, ödendi',
          onPress: async () => {
            setPayingLoading(true);
            try {
              const nextDate = await markAsPaid(expense);
              Alert.alert('Kaydedildi', `Sonraki ödeme: ${formatDate(nextDate)}`);
            } catch (error) {
              Alert.alert('Hata', getFirebaseErrorMessage(error));
            } finally {
              setPayingLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert('Kaydı sil', `"${expense.title}" silinsin mi? Bu işlem geri alınamaz.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteExpense(expense.id);
            navigation.goBack();
          } catch (error) {
            setDeleting(false);
            Alert.alert('Silinemedi', getFirebaseErrorMessage(error));
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}
    >
      {/* Üst kart */}
      <View style={styles.hero}>
        <View style={[styles.iconCircle, { backgroundColor: `${category.color}1A` }]}>
          <Ionicons name={category.icon} size={32} color={category.color} />
        </View>
        <Text style={styles.title}>{expense.title}</Text>
        <Text style={styles.amount}>{formatMoney(expense.amount, expense.currency)}</Text>
        <Text style={styles.cycle}>
          {getCycleLabel(expense.billingCycle)} ödeme
          {isForeign ? ` · ≈ ${formatMoney(amountTRY)}` : ''}
        </Text>
        {!isActive ? (
          <View style={styles.inactiveBadge}>
            <Text style={styles.inactiveText}>Pasif · toplamlara dahil değil</Text>
          </View>
        ) : null}
      </View>

      {/* Bilgi satırları */}
      <View style={styles.card}>
        <InfoRow icon="layers-outline" label="Tür" value={getTypeLabel(expense.type)} />
        <InfoRow icon={category.icon} label="Kategori" value={category.label} />
        <InfoRow icon="repeat-outline" label="Döngü" value={getCycleLabel(expense.billingCycle)} />
        <InfoRow
          icon="calendar-outline"
          label="Sonraki ödeme"
          value={`${formatDate(expense.nextPaymentDate)}\n${getRelativeDayLabel(daysLeft)}`}
          valueColor={isActive ? dueColor : COLORS.textMuted}
        />
        <InfoRow icon="stats-chart-outline" label="Aylık karşılığı" value={formatMoney(monthlyTRY)} />
        <InfoRow icon="trending-up-outline" label="Yıllık maliyet" value={formatMoney(monthlyTRY * 12)} />
        {expense.lastPaidDate ? (
          <InfoRow icon="checkmark-done-outline" label="Son ödeme" value={formatDate(expense.lastPaidDate)} />
        ) : null}
        {expense.note ? <InfoRow icon="document-text-outline" label="Not" value={expense.note} /> : null}
      </View>

      {/* Aksiyonlar */}
      <View style={styles.actions}>
        {isActive ? (
          <AppButton
            title="Ödendi olarak işaretle"
            icon="checkmark-circle-outline"
            onPress={handleMarkAsPaid}
            loading={payingLoading}
          />
        ) : null}
        <AppButton title="Düzenle" icon="create-outline" variant="secondary" onPress={goToEdit} />
        <AppButton title="Sil" icon="trash-outline" variant="danger" onPress={handleDelete} loading={deleting} />
      </View>

      {/* Ödeme geçmişi */}
      <Text style={styles.sectionTitle}>Ödeme geçmişi</Text>
      {expense.paymentHistory?.length ? (
        <View style={styles.card}>
          {expense.paymentHistory.map((payment, index) => (
            <View key={`${payment.paidOn}-${index}`} style={styles.historyRow}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.historyDate}>{formatDate(payment.dueDate ?? payment.paidOn)}</Text>
              <Text style={styles.historyAmount}>{formatMoney(payment.amount, payment.currency)}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.emptyHistory}>
          Henüz ödeme kaydı yok. Ödeme yaptığında “Ödendi olarak işaretle” butonuna bas.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  hero: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    ...SHADOW,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT.title,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  amount: {
    fontSize: FONT.hero,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },
  cycle: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  inactiveBadge: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  inactiveText: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.lg,
    ...SHADOW,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    width: 110,
  },
  infoValue: {
    flex: 1,
    fontSize: FONT.body,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'right',
  },
  actions: {
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT.large,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.xl,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  historyDate: {
    flex: 1,
    fontSize: FONT.body,
    color: COLORS.text,
  },
  historyAmount: {
    fontSize: FONT.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptyHistory: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    marginTop: SPACING.sm,
    lineHeight: 20,
  },
});
