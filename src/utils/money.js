// Para birimi yardımcıları.

const SYMBOLS = { TRY: '₺', USD: '$', EUR: '€' };

// 1234.5 -> "1.234,50 ₺" (Türkçe biçim). Intl API'sine bağımlı kalmamak için elle biçimlendirilir.
export const formatMoney = (amount, currency = 'TRY') => {
  const value = Number.isFinite(amount) ? amount : 0;
  const [intPart, decimalPart] = Math.abs(value).toFixed(2).split('.');
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = value < 0 ? '-' : '';
  const symbol = SYMBOLS[currency] ?? currency;
  return currency === 'TRY'
    ? `${sign}${withThousands},${decimalPart} ${symbol}`
    : `${sign}${symbol}${withThousands},${decimalPart}`;
};

// Kullanıcının yazdığı tutarı sayıya çevirir.
// Kabul edilenler: "149,99" / "149.99" / "1.299,90" / "1.299" (binlik ayırıcı) / "15000"
export const parseAmount = (text) => {
  if (typeof text !== 'string') return NaN;
  let normalized = text.trim().replace(/\s/g, '');
  if (normalized.includes(',')) {
    // Virgül varsa ondalık ayırıcıdır, noktalar binlik ayırıcıdır
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(normalized)) {
    // "1.299" veya "15.000" gibi: noktalar binlik ayırıcıdır
    normalized = normalized.replace(/\./g, '');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return NaN;
  return Number(normalized);
};

// Yıllık ödemeyi aylık karşılığa çevirir (karşılaştırma yapabilmek için).
export const toMonthlyAmount = (amount, billingCycle) =>
  billingCycle === 'yearly' ? amount / 12 : amount;

// rates: { TRY: 1, USD: 51.09, EUR: 55.6 } -> 1 birimin kaç TL ettiği
export const convertToTRY = (amount, currency, rates) => {
  if (currency === 'TRY') return amount;
  const rate = rates?.[currency];
  return Number.isFinite(rate) ? amount * rate : 0;
};
