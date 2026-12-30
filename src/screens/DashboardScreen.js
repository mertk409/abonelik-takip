// Özet ekranı: aylık/yıllık toplam, yaklaşan ödemeler ve kategori dağılımı.

import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import { usePreferences } from '../context/PreferencesContext';
import useExpenseStats from '../hooks/useExpenseStats';
import StatCard from '../components/StatCard';
import ExpenseCard from '../components/ExpenseCard';
import CategoryBreakdown from '../components/CategoryBreakdown';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import LoadingView from '../components/LoadingView';
import { formatMoney } from '../utils/money';
import { COLORS, FONT, RADIUS, SPACING } from '../constants/theme';

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { expenses, loading, error, rates, exchange } = useExpenses();
  const { upcomingDays } = usePreferences();

  // Custom hook: istatistikler sadece veriler değişince yeniden hesaplanır
  const stats = useExpenseStats(expenses, rates, upcomingDays);

  const goToDetail = (id) => navigation.navigate('ExpenseDetail', { expenseId: id });
  const goToAdd = () => navigation.navigate('ExpenseForm');

  if (loading) return <LoadingView message="Kayıtların yükleniyor..." />;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={exchange.loading}
          onRefresh={exchange.refresh}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />
      }
    >
      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* Üstteki büyük özet kartı */}
      <View style={styles.hero}>
        <Text style={styles.greeting}>Merhaba, {user?.name} 👋</Text>
        <Text style={styles.heroLabel}>Aylık toplam giderin</Text>
        <Text style={styles.heroValue}>{formatMoney(stats.monthlyTotal)}</Text>
        <View style={styles.heroFooter}>
          <View style={styles.heroPill}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.white} />
            <Text style={styles.heroPillText}>Yıllık {formatMoney(stats.yearlyTotal)}</Text>
          </View>
          <View style={styles.heroPill}>
            <Ionicons name="layers-outline" size={14} color={COLORS.white} />
            <Text style={styles.heroPillText}>{stats.activeCount} aktif kayıt</Text>
          </View>
        </View>
      </View>

      {expenses.length === 0 ? (
        <EmptyState
          icon="wallet-outline"
          title="Henüz kayıt yok"
          message="Netflix, Spotify, kira, faturalar... İlk abonelik veya sabit giderini ekleyerek başla."
          actionLabel="İlk kaydını ekle"
          onAction={goToAdd}
        />
      ) : (
        <>
          <View style={styles.statRow}>
            <StatCard
              label="Abonelikler"
              value={formatMoney(stats.subscriptionTotal)}
              subtitle="aylık"
              icon="tv-outline"
              color="#7C3AED"
            />
            <StatCard
              label="Sabit giderler"
              value={formatMoney(stats.fixedTotal)}
              subtitle="aylık"
              icon="home-outline"
              color="#EA580C"
            />
          </View>

          {stats.mostExpensive ? (
            <Pressable
              style={styles.highlight}
              onPress={() => goToDetail(stats.mostExpensive.id)}
            >
              <Ionicons name="trending-up-outline" size={20} color={COLORS.primary} />
              <Text style={styles.highlightText} numberOfLines={2}>
                En yüksek kalemin <Text style={styles.bold}>{stats.mostExpensive.title}</Text>: aylık{' '}
                {formatMoney(stats.mostExpensive.monthlyTRY)}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>
          ) : null}

          <SectionHeader
            title={`Yaklaşan ödemeler (${upcomingDays} gün)`}
            rightText={stats.upcoming.length > 0 ? formatMoney(stats.upcomingTotal) : undefined}
          />
          {stats.overdueCount > 0 ? (
            <Text style={styles.overdueText}>
              {stats.overdueCount} ödemenin tarihi geçmiş. Ödediysen detaydan “Ödendi” olarak işaretle.
            </Text>
          ) : null}
          {stats.upcoming.length === 0 ? (
            <View style={styles.infoBox}>
              <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.success} />
              <Text style={styles.infoText}>Önümüzdeki {upcomingDays} günde ödemen yok.</Text>
            </View>
          ) : (
            <View style={styles.list}>
              {stats.upcoming.map((item) => (
                <ExpenseCard
                  key={item.id}
                  expense={item}
                  rates={rates}
                  onPress={(expense) => goToDetail(expense.id)}
                />
              ))}
            </View>
          )}

          {stats.categoryBreakdown.length > 0 ? (
            <>
              <SectionHeader title="Kategori dağılımı" rightText="aylık" />
              <View style={styles.card}>
                <CategoryBreakdown items={stats.categoryBreakdown} />
              </View>
            </>
          ) : null}
        </>
      )}

      {/* Döviz kuru bilgisi (API'den gelen veri) */}
      <View style={styles.rateBox}>
        <Ionicons name="swap-horizontal-outline" size={16} color={COLORS.textMuted} />
        <Text style={styles.rateText}>
          1 USD = {formatMoney(rates.USD)} · 1 EUR = {formatMoney(rates.EUR)}
          {exchange.isFallback ? ' (tahmini)' : ''}
        </Text>
      </View>
      {exchange.error ? <Text style={styles.rateError}>{exchange.error}</Text> : null}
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.dangerLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: FONT.body,
  },
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg + 4,
    padding: SPACING.xl,
  },
  greeting: {
    color: COLORS.white,
    fontSize: FONT.medium,
    fontWeight: '600',
    opacity: 0.95,
  },
  heroLabel: {
    color: COLORS.white,
    opacity: 0.8,
    fontSize: FONT.body,
    marginTop: SPACING.lg,
  },
  heroValue: {
    color: COLORS.white,
    fontSize: FONT.hero + 4,
    fontWeight: '800',
    marginTop: SPACING.xs,
  },
  heroFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.pill,
  },
  heroPillText: {
    color: COLORS.white,
    fontSize: FONT.small + 1,
    fontWeight: '600',
  },
  statRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  highlightText: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT.body,
  },
  bold: {
    fontWeight: '700',
  },
  overdueText: {
    color: COLORS.danger,
    fontSize: FONT.small + 1,
    marginTop: -SPACING.sm,
    marginBottom: SPACING.md,
  },
  list: {
    gap: SPACING.md,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.md,
  },
  infoText: {
    color: COLORS.text,
    fontSize: FONT.body,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  rateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    marginTop: SPACING.xl,
  },
  rateText: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
  },
  rateError: {
    color: COLORS.warning,
    fontSize: FONT.small,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});
