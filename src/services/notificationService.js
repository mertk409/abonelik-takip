// Yerel bildirimler (expo-notifications): izin isteme, ödeme hatırlatmalarını planlama ve iptal etme.
// Bildirimler telefonun kendisi tarafından, belirlenen tarihte gösterilir; sunucu gerekmez.

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { formatMoney } from '../utils/money';
import { formatDate } from '../utils/date';
import { buildReminderTitle, planReminders } from '../utils/reminders';

const CHANNEL_ID = 'payment-reminders';

// Uygulama açıkken gelen bildirim de ekranın üstünde görünsün
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Android'de bildirimler bir "kanal" üzerinden gönderilir
const ensureAndroidChannel = async () => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Ödeme hatırlatmaları',
    importance: AndroidImportance.HIGH,
  });
};

export const hasNotificationPermission = async () => {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
};

// İzin daha önce verilmediyse kullanıcıya sorar. true = izin var.
export const requestNotificationPermission = async () => {
  await ensureAndroidChannel();
  if (await hasNotificationPermission()) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
};

const schedule = (title, body, trigger, data = {}) =>
  Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: true },
    trigger: { ...trigger, channelId: CHANNEL_ID },
  });

// İşlemler sırayla çalışsın: art arda gelen "iptal et + yeniden planla" çağrıları birbirine karışmasın
let queue = Promise.resolve();
const enqueue = (task) => {
  queue = queue.then(task, task);
  return queue;
};

export const cancelAllReminders = () =>
  enqueue(() => Notifications.cancelAllScheduledNotificationsAsync());

// Eski hatırlatmaları silip güncel kayıtlara göre yeniden planlar. Planlanan bildirim sayısını döndürür.
export const scheduleReminders = (expenses, daysBefore) =>
  enqueue(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await ensureAndroidChannel();
    const plan = planReminders(expenses, daysBefore);
    for (const { expense, date } of plan) {
      await schedule(
        buildReminderTitle(expense.title, daysBefore),
        `${formatMoney(expense.amount, expense.currency)} · ${formatDate(expense.nextPaymentDate)}`,
        { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
        { expenseId: expense.id }
      );
    }
    return plan.length;
  });

// Sunumda göstermek için: 5 saniye sonra bir deneme bildirimi
export const sendTestNotification = async () => {
  await ensureAndroidChannel();
  return schedule(
    'Abonelik Takip',
    'Bildirimler çalışıyor! Ödeme günü yaklaşınca böyle hatırlatma alacaksın.',
    { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 }
  );
};
