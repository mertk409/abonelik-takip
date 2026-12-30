// Tarih yardımcıları.
// Tarihler veritabanında 'YYYY-AA-GG' (ISO) metni olarak saklanır.
// Böylece saat dilimi kaymaları olmaz ve tarihler alfabetik olarak da doğru sıralanır.

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const pad = (n) => String(n).padStart(2, '0');

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseISODate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const todayISO = () => toISODate(new Date());

export const isValidISODate = (iso) => {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const date = parseISODate(iso);
  return toISODate(date) === iso; // 2026-02-30 gibi geçersiz tarihleri yakalar
};

// Bugünden hedef tarihe kaç gün kaldığını döndürür (geçmişse negatif).
export const daysUntil = (iso, from = new Date()) => {
  const target = parseISODate(iso);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((target - start) / MS_PER_DAY);
};

// Tarihe ay ekler. Ayın son gününü aşarsa (31 Ocak + 1 ay) o ayın son gününe sabitler.
// preferredDay verilirse (ör. her ayın 31'i) kısa aylardan sonra tekrar o güne döner.
export const addMonths = (iso, months, preferredDay) => {
  const [year, month, day] = iso.split('-').map(Number);
  const totalMonths = month - 1 + months;
  const newYear = year + Math.floor(totalMonths / 12);
  const newMonth = ((totalMonths % 12) + 12) % 12;
  const lastDayOfMonth = new Date(newYear, newMonth + 1, 0).getDate();
  const targetDay = Math.min(preferredDay || day, lastDayOfMonth);
  return toISODate(new Date(newYear, newMonth, targetDay));
};

export const getNextPaymentDate = (iso, billingCycle, preferredDay) =>
  addMonths(iso, billingCycle === 'yearly' ? 12 : 1, preferredDay);

export const formatDate = (iso) => {
  if (!isValidISODate(iso)) return '-';
  const date = parseISODate(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatShortDate = (iso) => {
  if (!isValidISODate(iso)) return '-';
  const date = parseISODate(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
};

export const getRelativeDayLabel = (days) => {
  if (days < 0) return `${Math.abs(days)} gün gecikti`;
  if (days === 0) return 'Bugün';
  if (days === 1) return 'Yarın';
  return `${days} gün sonra`;
};
