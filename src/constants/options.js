// Formlarda ve listelerde kullanılan sabit seçenekler.

export const EXPENSE_TYPES = [
  { value: 'subscription', label: 'Dijital Abonelik', icon: 'tv-outline' },
  { value: 'fixed', label: 'Sabit Gider', icon: 'home-outline' },
];

// group: kategorinin hangi türde gösterileceği ('both' = iki türde de)
export const CATEGORIES = [
  { value: 'video', label: 'Video / Dizi', icon: 'film-outline', color: '#E11D48', group: 'subscription' },
  { value: 'music', label: 'Müzik', icon: 'musical-notes-outline', color: '#16A34A', group: 'subscription' },
  { value: 'software', label: 'Yazılım / Yapay Zekâ', icon: 'code-slash-outline', color: '#2563EB', group: 'subscription' },
  { value: 'cloud', label: 'Bulut Depolama', icon: 'cloud-outline', color: '#0891B2', group: 'subscription' },
  { value: 'game', label: 'Oyun', icon: 'game-controller-outline', color: '#7C3AED', group: 'subscription' },
  { value: 'education', label: 'Eğitim', icon: 'school-outline', color: '#CA8A04', group: 'subscription' },
  { value: 'rent', label: 'Kira / Aidat', icon: 'home-outline', color: '#EA580C', group: 'fixed' },
  { value: 'bills', label: 'Faturalar', icon: 'flash-outline', color: '#F59E0B', group: 'fixed' },
  { value: 'internet', label: 'İnternet / Telefon', icon: 'wifi-outline', color: '#0EA5E9', group: 'fixed' },
  { value: 'transport', label: 'Ulaşım', icon: 'car-outline', color: '#64748B', group: 'fixed' },
  { value: 'insurance', label: 'Sigorta', icon: 'shield-checkmark-outline', color: '#059669', group: 'fixed' },
  { value: 'other', label: 'Diğer', icon: 'ellipsis-horizontal-circle-outline', color: '#6B7280', group: 'both' },
];

export const BILLING_CYCLES = [
  { value: 'monthly', label: 'Aylık' },
  { value: 'yearly', label: 'Yıllık' },
];

export const CURRENCIES = [
  { value: 'TRY', label: '₺ TL', symbol: '₺' },
  { value: 'USD', label: '$ USD', symbol: '$' },
  { value: 'EUR', label: '€ EUR', symbol: '€' },
];

export const UPCOMING_DAY_OPTIONS = [3, 7, 14, 30];

// Ödeme hatırlatması ödemeden kaç gün önce gelsin (0 = ödeme günü)
export const REMINDER_DAY_OPTIONS = [
  { value: 0, label: 'Ödeme günü' },
  { value: 1, label: '1 gün önce' },
  { value: 3, label: '3 gün önce' },
];

// Yeni kayıt eklerken tek dokunuşla doldurulabilen hazır şablonlar.
// Fiyatlar sık değiştiği için tutar bilerek boş bırakılır.
export const PRESETS = [
  { title: 'Netflix', type: 'subscription', category: 'video', currency: 'TRY' },
  { title: 'Spotify', type: 'subscription', category: 'music', currency: 'TRY' },
  { title: 'YouTube Premium', type: 'subscription', category: 'video', currency: 'TRY' },
  { title: 'Disney+', type: 'subscription', category: 'video', currency: 'TRY' },
  { title: 'Amazon Prime', type: 'subscription', category: 'video', currency: 'TRY' },
  { title: 'iCloud+', type: 'subscription', category: 'cloud', currency: 'TRY' },
  { title: 'Google One', type: 'subscription', category: 'cloud', currency: 'TRY' },
  { title: 'ChatGPT Plus', type: 'subscription', category: 'software', currency: 'USD' },
  { title: 'Xbox Game Pass', type: 'subscription', category: 'game', currency: 'TRY' },
  { title: 'Kira', type: 'fixed', category: 'rent', currency: 'TRY' },
  { title: 'Aidat', type: 'fixed', category: 'rent', currency: 'TRY' },
  { title: 'Elektrik', type: 'fixed', category: 'bills', currency: 'TRY' },
  { title: 'Doğalgaz', type: 'fixed', category: 'bills', currency: 'TRY' },
  { title: 'Su', type: 'fixed', category: 'bills', currency: 'TRY' },
  { title: 'Ev İnterneti', type: 'fixed', category: 'internet', currency: 'TRY' },
  { title: 'Telefon Faturası', type: 'fixed', category: 'internet', currency: 'TRY' },
];

export const getCategory = (value) =>
  CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[CATEGORIES.length - 1];

export const getCategoriesForType = (type) =>
  CATEGORIES.filter((c) => c.group === type || c.group === 'both');

export const getTypeLabel = (value) =>
  EXPENSE_TYPES.find((t) => t.value === value)?.label ?? 'Bilinmiyor';

export const getCycleLabel = (value) =>
  BILLING_CYCLES.find((c) => c.value === value)?.label ?? '';
