// Giderlerim ekranı: tüm kayıtların listesi, arama, filtre ve sıralama (CRUD → Listeleme).

import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../context/ExpenseContext';
import { usePreferences } from '../context/PreferencesContext';
import ExpenseCard from '../components/ExpenseCard';
import ChipGroup from '../components/ChipGroup';
import EmptyState from '../components/EmptyState';
import LoadingView from '../components/LoadingView';
import { convertToTRY, toMonthlyAmount } from '../utils/money';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { COLORS, FONT, RADIUS, SHADOW, SPACING } from '../constants/theme';

const FILTERS = [
  { value: 'all', label: 'Tümü' },
  { value: 'subscription', label: 'Abonelikler', icon: 'tv-outline' },
  { value: 'fixed', label: 'Sabit giderler', icon: 'home-outline' },
];

const SORTS = [
  { value: 'date', label: 'Tarih', icon: 'calendar-outline' },
  { value: 'amount', label: 'Tutar', icon: 'cash-outline' },
  { value: 'name', label: 'İsim', icon: 'text-outline' },
];

export default function ExpenseListScreen({ navigation }) {
  const { expenses, loading, error, rates, exchange, deleteExpense } = useExpenses();
  const { showInactive } = usePreferences();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  // Filtreleme + arama + sıralama. Sadece bağımlılıklar değişince yeniden hesaplanır.
  const visibleExpenses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('tr-TR');
    const monthlyTRY = (e) => convertToTRY(toMonthlyAmount(e.amount, e.billingCycle), e.currency, rates);

    return expenses
      .filter((e) => showInactive || e.isActive !== false)
      .filter((e) => filter === 'all' || e.type === filter)
      .filter((e) => !query || e.title.toLocaleLowerCase('tr-TR').includes(query))
      .sort((a, b) => {
        if (sortBy === 'amount') return monthlyTRY(b) - monthlyTRY(a);
        if (sortBy === 'name') return a.title.localeCompare(b.title, 'tr');
        return a.nextPaymentDate.localeCompare(b.nextPaymentDate);
      });
  }, [expenses, search, filter, sortBy, showInactive, rates]);

  const confirmDelete = useCallback(
    (expense) => {
      Alert.alert('Kaydı sil', `"${expense.title}" silinsin mi? Bu işlem geri alınamaz.`, [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExpense(expense.id);
            } catch (err) {
              Alert.alert('Silinemedi', getFirebaseErrorMessage(err));
            }
          },
        },
      ]);
    },
    [deleteExpense]
  );

  // Uzun basınca hızlı işlem menüsü
  const showActions = useCallback(
    (expense) => {
      Alert.alert(expense.title, 'Ne yapmak istersin?', [
        { text: 'Düzenle', onPress: () => navigation.navigate('ExpenseForm', { expenseId: expense.id }) },
        { text: 'Sil', style: 'destructive', onPress: () => confirmDelete(expense) },
        { text: 'Vazgeç', style: 'cancel' },
      ]);
    },
    [navigation, confirmDelete]
  );

  const openDetail = useCallback(
    (expense) => navigation.navigate('ExpenseDetail', { expenseId: expense.id }),
    [navigation]
  );

  // Kartlara her seferinde aynı fonksiyonlar gider; verisi değişmeyen kart tekrar çizilmez (memo)
  const renderItem = useCallback(
    ({ item }) => (
      <ExpenseCard expense={item} rates={rates} onPress={openDetail} onLongPress={showActions} />
    ),
    [rates, openDetail, showActions]
  );

  if (loading) return <LoadingView message="Kayıtların yükleniyor..." />;

  const isFiltering = search.trim() !== '' || filter !== 'all';

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleExpenses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={exchange.loading}
            onRefresh={exchange.refresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Ara (ör. Netflix)"
                placeholderTextColor={COLORS.textMuted}
                value={search}
                onChangeText={setSearch}
                returnKeyType="search"
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={10} accessibilityLabel="Aramayı temizle">
                  <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
                </Pressable>
              ) : null}
            </View>
            <ChipGroup options={FILTERS} selected={filter} onSelect={setFilter} />
            <View style={styles.sortRow}>
              <Text style={styles.sortLabel}>Sırala:</Text>
              <ChipGroup options={SORTS} selected={sortBy} onSelect={setSortBy} style={styles.flex} />
            </View>
            <Text style={styles.count}>
              {visibleExpenses.length} kayıt gösteriliyor · uzun basarak düzenle/sil
            </Text>
          </View>
        }
        ListEmptyComponent={
          isFiltering ? (
            <EmptyState
              icon="search-outline"
              title="Sonuç bulunamadı"
              message="Arama veya filtreyi değiştirmeyi dene."
            />
          ) : (
            <EmptyState
              icon="receipt-outline"
              title="Listen boş"
              message="Sağ alttaki + butonuyla ilk abonelik veya giderini ekle."
              actionLabel="Kayıt ekle"
              onAction={() => navigation.navigate('ExpenseForm')}
            />
          )
        }
      />

      {/* Yüzen ekleme butonu (FAB) */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => navigation.navigate('ExpenseForm')}
        accessibilityRole="button"
        accessibilityLabel="Yeni kayıt ekle"
      >
        <Ionicons name="add" size={30} color={COLORS.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.lg,
    paddingBottom: 100, // FAB'ın altında kalmasın
  },
  header: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  error: {
    color: COLORS.danger,
    fontSize: FONT.body,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT.medium,
    color: COLORS.text,
    paddingVertical: SPACING.md,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sortLabel: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
  },
  flex: {
    flex: 1,
  },
  count: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
  },
  separator: {
    height: SPACING.md,
  },
  fab: {
    position: 'absolute',
    right: SPACING.xl,
    bottom: SPACING.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW,
    shadowOpacity: 0.25,
    elevation: 6,
  },
  fabPressed: {
    transform: [{ scale: 0.95 }],
  },
});
