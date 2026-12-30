// Özel hook: kayıtlar veya bildirim tercihleri değiştikçe ödeme hatırlatmalarını yeniden planlar.
// Ayrıca bildirime dokunulunca ilgili kaydın detay ekranını açar.
// Sadece giriş yapılmışken çalışan MainTabs içinde kullanılır.

import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useExpenses } from '../context/ExpenseContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  cancelAllReminders,
  hasNotificationPermission,
  scheduleReminders,
} from '../services/notificationService';

export default function usePaymentReminders() {
  const { expenses, loading } = useExpenses();
  const { remindersEnabled, reminderDaysBefore } = usePreferences();
  const navigation = useNavigation();

  // 1) Kayıtlar veya tercihler değişince planı güncelle
  useEffect(() => {
    if (loading) return;
    const update = async () => {
      if (remindersEnabled && (await hasNotificationPermission())) {
        await scheduleReminders(expenses, reminderDaysBefore);
      } else {
        await cancelAllReminders();
      }
    };
    update().catch((error) => console.log('Hatırlatmalar planlanamadı:', error.message));
  }, [expenses, loading, remindersEnabled, reminderDaysBefore]);

  // 2) Çıkış yapılınca (bu ekran kapanınca) bekleyen hatırlatmaları sil
  useEffect(() => {
    return () => {
      cancelAllReminders().catch(() => {});
    };
  }, []);

  // 3) Bildirime dokunulunca ilgili kaydın detayını aç
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const expenseId = response.notification.request.content.data?.expenseId;
      if (expenseId) navigation.navigate('ExpenseDetail', { expenseId });
    });
    return () => subscription.remove();
  }, [navigation]);
}
