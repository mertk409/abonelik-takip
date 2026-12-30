// Ödeme hatırlatmalarının hangi gün ve saatte gönderileceğini hesaplar.
// Saf (pure) fonksiyonlardır: bildirim kütüphanesine dokunmazlar, bu yüzden kolayca test edilebilirler.

import { parseISODate } from './date';

export const REMINDER_HOUR = 10; // hatırlatmalar sabah 10:00'da gelir
export const MAX_REMINDERS = 60; // iOS aynı anda en fazla 64 planlı bildirime izin veriyor

// Ödeme tarihinden daysBefore gün önce, saat 10:00
export const getReminderDate = (nextPaymentDate, daysBefore) => {
  const date = parseISODate(nextPaymentDate);
  date.setDate(date.getDate() - daysBefore);
  date.setHours(REMINDER_HOUR, 0, 0, 0);
  return date;
};

export const buildReminderTitle = (title, daysBefore) => {
  if (daysBefore === 0) return `Bugün ödeme günü: ${title}`;
  if (daysBefore === 1) return `Yarın ödeme günü: ${title}`;
  return `${daysBefore} gün sonra ödeme: ${title}`;
};

// Aktif kayıtlar için, zamanı henüz geçmemiş hatırlatmaları en yakından uzağa sıralar.
export function planReminders(expenses, daysBefore, now = new Date()) {
  return expenses
    .filter((e) => e.isActive !== false)
    .map((expense) => ({ expense, date: getReminderDate(expense.nextPaymentDate, daysBefore) }))
    .filter(({ date }) => date > now)
    .sort((a, b) => a.date - b.date)
    .slice(0, MAX_REMINDERS);
}
