// Ekleme / düzenleme ekranı (CRUD → Create + Update).
// route.params.expenseId varsa düzenleme modunda açılır, yoksa yeni kayıt ekler.

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../context/ExpenseContext';
import FormInput from '../components/FormInput';
import AppButton from '../components/AppButton';
import ChipGroup from '../components/ChipGroup';
import OptionPickerModal from '../components/OptionPickerModal';
import EmptyState from '../components/EmptyState';
import {
  BILLING_CYCLES,
  CURRENCIES,
  EXPENSE_TYPES,
  PRESETS,
  getCategoriesForType,
  getCategory,
} from '../constants/options';
import { formatDate, parseISODate, toISODate, todayISO } from '../utils/date';
import { parseAmount } from '../utils/money';
import { hasErrors, validateExpense } from '../utils/validation';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { COLORS, FONT, RADIUS, SPACING } from '../constants/theme';

// Formun başlangıç değerleri: düzenlemede mevcut kayıttan, eklemede varsayılanlardan gelir.
const buildInitialForm = (expense) =>
  expense
    ? {
        type: expense.type,
        title: expense.title,
        amount: String(expense.amount).replace('.', ','),
        currency: expense.currency,
        billingCycle: expense.billingCycle,
        category: expense.category,
        nextPaymentDate: expense.nextPaymentDate,
        isActive: expense.isActive !== false,
        note: expense.note ?? '',
      }
    : {
        type: 'subscription',
        title: '',
        amount: '',
        currency: 'TRY',
        billingCycle: 'monthly',
        category: 'video',
        nextPaymentDate: todayISO(),
        isActive: true,
        note: '',
      };

export default function ExpenseFormScreen({ navigation, route }) {
  const expenseId = route.params?.expenseId;
  const isEditMode = Boolean(expenseId);

  const { getExpenseById, addExpense, updateExpense } = useExpenses();
  const existingExpense = isEditMode ? getExpenseById(expenseId) : undefined;
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets(); // Android/iOS alt sistem çubuğu payı

  // Lazy initial state: buildInitialForm sadece ilk render'da çalışır
  const [form, setForm] = useState(() => buildInitialForm(existingExpense));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const amountRef = useRef(null);

  // Ekran başlığını moda göre ayarla (çizimden önce çalışır, başlık titremez)
  useLayoutEffect(() => {
    navigation.setOptions({ title: isEditMode ? 'Kaydı Düzenle' : 'Yeni Kayıt' });
  }, [navigation, isEditMode]);

  const categoryOptions = useMemo(() => getCategoriesForType(form.type), [form.type]);
  const presetOptions = useMemo(() => PRESETS.filter((p) => p.type === form.type), [form.type]);
  const selectedCategory = getCategory(form.category);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Tür değişince, seçili kategori o türe ait değilse ilk uygun kategoriye geç
  const handleTypeChange = (type) => {
    setForm((prev) => {
      const validCategories = getCategoriesForType(type);
      const isCategoryValid = validCategories.some((c) => c.value === prev.category);
      return { ...prev, type, category: isCategoryValid ? prev.category : validCategories[0].value };
    });
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({ ...prev, ...preset }));
    setErrors({});
    amountRef.current?.focus(); // isim dolduruldu, sıra tutarda
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') setShowDatePicker(false); // Android'de dialog kendiliğinden kapanır
    if (event.type === 'set' && selectedDate) {
      updateField('nextPaymentDate', toISODate(selectedDate));
    }
  };

  const handleSave = async () => {
    const validationErrors = validateExpense(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    const payload = {
      type: form.type,
      title: form.title.trim(),
      amount: parseAmount(form.amount),
      currency: form.currency,
      billingCycle: form.billingCycle,
      category: form.category,
      nextPaymentDate: form.nextPaymentDate,
      billingDay: parseISODate(form.nextPaymentDate).getDate(), // ayın kaçında ödendiği
      isActive: form.isActive,
      note: form.note.trim(),
    };

    setSaving(true);
    try {
      if (isEditMode) await updateExpense(expenseId, payload);
      else await addExpense(payload);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Kaydedilemedi', getFirebaseErrorMessage(error));
      setSaving(false);
    }
  };

  // Düzenlenmek istenen kayıt silinmişse
  if (isEditMode && !existingExpense) {
    return (
      <View style={styles.screen}>
        <EmptyState icon="alert-circle-outline" title="Kayıt bulunamadı" message="Bu kayıt silinmiş olabilir." />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={headerHeight}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Tür</Text>
        <ChipGroup options={EXPENSE_TYPES} selected={form.type} onSelect={handleTypeChange} />

        {!isEditMode && (
          <>
            <Text style={[styles.label, styles.spaced]}>Hızlı seç</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRow}>
              {presetOptions.map((preset) => (
                <Pressable
                  key={preset.title}
                  onPress={() => applyPreset(preset)}
                  style={({ pressed }) => [
                    styles.preset,
                    form.title === preset.title && styles.presetSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.presetText}>{preset.title}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}

        <FormInput
          label="İsim"
          icon="pricetag-outline"
          placeholder={form.type === 'subscription' ? 'ör. Netflix' : 'ör. Kira'}
          value={form.title}
          onChangeText={(text) => updateField('title', text)}
          error={errors.title}
          maxLength={40}
          returnKeyType="next"
          onSubmitEditing={() => amountRef.current?.focus()}
          style={styles.spaced}
        />

        <FormInput
          label="Tutar"
          icon="cash-outline"
          placeholder="ör. 149,99"
          value={form.amount}
          onChangeText={(text) => updateField('amount', text)}
          error={errors.amount}
          keyboardType="decimal-pad"
          inputRef={amountRef}
        />

        <Text style={styles.label}>Para birimi</Text>
        <ChipGroup
          options={CURRENCIES}
          selected={form.currency}
          onSelect={(value) => updateField('currency', value)}
        />

        <Text style={[styles.label, styles.spaced]}>Ödeme döngüsü</Text>
        <ChipGroup
          options={BILLING_CYCLES}
          selected={form.billingCycle}
          onSelect={(value) => updateField('billingCycle', value)}
        />

        <Text style={[styles.label, styles.spaced]}>Kategori</Text>
        <Pressable
          style={[styles.selectBox, errors.category && styles.selectBoxError]}
          onPress={() => setShowCategoryPicker(true)}
        >
          <Ionicons name={selectedCategory.icon} size={20} color={selectedCategory.color} />
          <Text style={styles.selectText}>{selectedCategory.label}</Text>
          <Ionicons name="chevron-down" size={20} color={COLORS.textMuted} />
        </Pressable>

        <Text style={[styles.label, styles.spaced]}>
          {isEditMode ? 'Sonraki ödeme tarihi' : 'İlk / sonraki ödeme tarihi'}
        </Text>
        <Pressable
          style={[styles.selectBox, errors.nextPaymentDate && styles.selectBoxError]}
          onPress={() => setShowDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
          <Text style={styles.selectText}>{formatDate(form.nextPaymentDate)}</Text>
          <Ionicons name="chevron-down" size={20} color={COLORS.textMuted} />
        </Pressable>
        {errors.nextPaymentDate ? <Text style={styles.errorText}>{errors.nextPaymentDate}</Text> : null}

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.switchTitle}>Aktif</Text>
            <Text style={styles.switchHint}>Pasif kayıtlar toplamlara dahil edilmez.</Text>
          </View>
          <Switch
            value={form.isActive}
            onValueChange={(value) => updateField('isActive', value)}
            trackColor={{ true: COLORS.primary, false: COLORS.border }}
            thumbColor={COLORS.white}
          />
        </View>

        <FormInput
          label="Not (isteğe bağlı)"
          icon="document-text-outline"
          placeholder="ör. Aile paketi, 4 kişi paylaşıyoruz"
          value={form.note}
          onChangeText={(text) => updateField('note', text)}
          multiline
          maxLength={200}
          style={styles.spaced}
        />

        <AppButton
          title={isEditMode ? 'Değişiklikleri Kaydet' : 'Kaydet'}
          icon="checkmark"
          onPress={handleSave}
          loading={saving}
        />
      </ScrollView>

      <OptionPickerModal
        visible={showCategoryPicker}
        title="Kategori seç"
        options={categoryOptions}
        selected={form.category}
        onSelect={(value) => updateField('category', value)}
        onClose={() => setShowCategoryPicker(false)}
      />

      {/* Tarih seçici: Android'de sistem dialogu, iOS'ta alttan açılan pencere */}
      {showDatePicker && Platform.OS === 'android' ? (
        <DateTimePicker
          value={parseISODate(form.nextPaymentDate)}
          mode="date"
          onChange={handleDateChange}
        />
      ) : null}
      {Platform.OS === 'ios' ? (
        <Modal visible={showDatePicker} transparent animationType="slide" onRequestClose={() => setShowDatePicker(false)}>
          <Pressable style={styles.overlay} onPress={() => setShowDatePicker(false)} />
          <View style={styles.dateSheet}>
            <DateTimePicker
              value={parseISODate(form.nextPaymentDate)}
              mode="date"
              display="inline"
              locale="tr-TR"
              onChange={handleDateChange}
            />
            <AppButton title="Tamam" onPress={() => setShowDatePicker(false)} />
          </View>
        </Modal>
      ) : null}
    </KeyboardAvoidingView>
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
  flex: {
    flex: 1,
  },
  label: {
    fontSize: FONT.body,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  spaced: {
    marginTop: SPACING.lg,
  },
  presetRow: {
    gap: SPACING.sm,
    paddingRight: SPACING.lg,
  },
  preset: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  presetSelected: {
    borderColor: COLORS.primary,
  },
  presetText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: FONT.body,
  },
  pressed: {
    opacity: 0.7,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    minHeight: 50,
  },
  selectBoxError: {
    borderColor: COLORS.danger,
  },
  selectText: {
    flex: 1,
    fontSize: FONT.medium,
    color: COLORS.text,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONT.small,
    marginTop: SPACING.xs,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },
  switchTitle: {
    fontSize: FONT.medium,
    fontWeight: '600',
    color: COLORS.text,
  },
  switchHint: {
    fontSize: FONT.small,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
  },
  dateSheet: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
  },
});
