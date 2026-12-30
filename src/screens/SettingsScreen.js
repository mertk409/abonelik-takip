// Ayarlar ekranı: profil, tercihler, bildirimler, döviz kurları, hakkında ve çıkış.

import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import { usePreferences } from '../context/PreferencesContext';
import ChipGroup from '../components/ChipGroup';
import AppButton from '../components/AppButton';
import { REMINDER_DAY_OPTIONS, UPCOMING_DAY_OPTIONS } from '../constants/options';
import { requestNotificationPermission, sendTestNotification } from '../services/notificationService';
import { formatMoney } from '../utils/money';
import { COLORS, FONT, RADIUS, SHADOW, SPACING } from '../constants/theme';

const formatDateTime = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { expenses, exchange } = useExpenses();
  const {
    upcomingDays,
    setUpcomingDays,
    showInactive,
    setShowInactive,
    remindersEnabled,
    setRemindersEnabled,
    reminderDaysBefore,
    setReminderDaysBefore,
  } = usePreferences();
  const [aboutVisible, setAboutVisible] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const dayOptions = UPCOMING_DAY_OPTIONS.map((d) => ({ value: d, label: `${d} gün` }));

  const showPermissionAlert = () =>
    Alert.alert(
      'Bildirim izni yok',
      'Telefonun Ayarlar uygulamasından bu uygulamaya (Expo Go) bildirim izni verip tekrar dene.'
    );

  // Hatırlatmalar açılırken önce bildirim izni istenir
  const handleToggleReminders = async (value) => {
    if (!value) {
      setRemindersEnabled(false);
      return;
    }
    const granted = await requestNotificationPermission();
    if (granted) setRemindersEnabled(true);
    else showPermissionAlert();
  };

  const handleTestNotification = async () => {
    setSendingTest(true);
    try {
      if (!(await requestNotificationPermission())) {
        showPermissionAlert();
        return;
      }
      await sendTestNotification();
      Alert.alert('Test bildirimi', '5 saniye içinde bir bildirim gelecek.');
    } catch {
      Alert.alert('Hata', 'Bildirim gönderilemedi.');
    } finally {
      setSendingTest(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Çıkış yap', 'Hesabından çıkış yapmak istediğine emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış yap', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Profil */}
      <View style={[styles.card, styles.profile]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toLocaleUpperCase('tr-TR')}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.meta}>{expenses.length} kayıt</Text>
        </View>
      </View>

      {/* Tercihler */}
      <Text style={styles.sectionTitle}>Tercihler</Text>
      <View style={styles.card}>
        <Text style={styles.itemTitle}>Yaklaşan ödeme aralığı</Text>
        <Text style={styles.itemHint}>Özet ekranında kaç gün sonrasına kadar ödemeler gösterilsin?</Text>
        <ChipGroup options={dayOptions} selected={upcomingDays} onSelect={setUpcomingDays} style={styles.chips} />

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>Pasif kayıtları göster</Text>
            <Text style={styles.itemHint}>Giderlerim listesinde pasif kayıtlar da görünsün.</Text>
          </View>
          <Switch
            value={showInactive}
            onValueChange={setShowInactive}
            trackColor={{ true: COLORS.primary, false: COLORS.border }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>

      {/* Bildirimler */}
      <Text style={styles.sectionTitle}>Bildirimler</Text>
      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>Ödeme hatırlatmaları</Text>
            <Text style={styles.itemHint}>
              {"Ödeme günü yaklaşınca saat 10:00'da bildirim gelsin."}
            </Text>
          </View>
          <Switch
            value={remindersEnabled}
            onValueChange={handleToggleReminders}
            trackColor={{ true: COLORS.primary, false: COLORS.border }}
            thumbColor={COLORS.white}
          />
        </View>

        {remindersEnabled ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.itemTitle}>Ne zaman hatırlatılsın?</Text>
            <ChipGroup
              options={REMINDER_DAY_OPTIONS}
              selected={reminderDaysBefore}
              onSelect={setReminderDaysBefore}
              style={styles.chips}
            />
          </>
        ) : null}

        <AppButton
          title="Test bildirimi gönder"
          icon="notifications-outline"
          variant="secondary"
          onPress={handleTestNotification}
          loading={sendingTest}
          style={styles.refreshButton}
        />
      </View>

      {/* Döviz kurları (API) */}
      <Text style={styles.sectionTitle}>Döviz kurları</Text>
      <View style={styles.card}>
        <View style={styles.rateRow}>
          <Text style={styles.rateLabel}>🇺🇸 1 USD</Text>
          <Text style={styles.rateValue}>{formatMoney(exchange.rates.USD)}</Text>
        </View>
        <View style={styles.rateRow}>
          <Text style={styles.rateLabel}>🇪🇺 1 EUR</Text>
          <Text style={styles.rateValue}>{formatMoney(exchange.rates.EUR)}</Text>
        </View>
        <Text style={styles.itemHint}>
          Kaynak: {exchange.source}
          {exchange.updatedAt ? ` · Güncelleme: ${formatDateTime(exchange.updatedAt)}` : ''}
        </Text>
        {exchange.error ? <Text style={styles.warning}>{exchange.error}</Text> : null}
        <AppButton
          title="Kurları yenile"
          icon="refresh-outline"
          variant="secondary"
          onPress={exchange.refresh}
          loading={exchange.loading}
          style={styles.refreshButton}
        />
      </View>

      {/* Diğer */}
      <Text style={styles.sectionTitle}>Diğer</Text>
      <View style={styles.card}>
        <Pressable style={styles.linkRow} onPress={() => setAboutVisible(true)}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.primary} />
          <Text style={styles.linkText}>Uygulama hakkında</Text>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <AppButton
        title="Çıkış Yap"
        icon="log-out-outline"
        variant="danger"
        onPress={handleLogout}
        style={styles.logout}
      />

      {/* Hakkında penceresi */}
      <Modal visible={aboutVisible} transparent animationType="fade" onRequestClose={() => setAboutVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <Ionicons name="wallet" size={32} color={COLORS.white} />
            </View>
            <Text style={styles.modalTitle}>Abonelik Takip</Text>
            <Text style={styles.modalVersion}>Sürüm 1.0.0 · Geliştiren: Mert</Text>
            <Text style={styles.modalText}>
              {'Sabit giderlerini ve dijital aboneliklerini tek yerden takip etmen için geliştirildi. ' +
                "React Native (Expo), Firebase Authentication, Cloud Firestore, döviz kuru API'si ve yerel bildirimler kullanır."}
            </Text>
            <AppButton title="Kapat" onPress={() => setAboutVisible(false)} style={styles.modalButton} />
          </View>
        </View>
      </Modal>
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
  flex: {
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: FONT.title,
    fontWeight: '800',
  },
  name: {
    fontSize: FONT.large,
    fontWeight: '700',
    color: COLORS.text,
  },
  email: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  meta: {
    fontSize: FONT.small,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT.body,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  itemTitle: {
    fontSize: FONT.medium,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemHint: {
    fontSize: FONT.small,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  chips: {
    marginTop: SPACING.md,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  rateLabel: {
    fontSize: FONT.medium,
    color: COLORS.text,
  },
  rateValue: {
    fontSize: FONT.medium,
    fontWeight: '700',
    color: COLORS.text,
  },
  warning: {
    color: COLORS.warning,
    fontSize: FONT.small,
    marginTop: SPACING.xs,
  },
  refreshButton: {
    marginTop: SPACING.md,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  linkText: {
    flex: 1,
    fontSize: FONT.medium,
    color: COLORS.text,
  },
  logout: {
    marginTop: SPACING.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg + 4,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: FONT.title,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  modalVersion: {
    fontSize: FONT.small,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  modalText: {
    fontSize: FONT.body,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: SPACING.md,
  },
  modalButton: {
    alignSelf: 'stretch',
    marginTop: SPACING.xl,
  },
});
