// Döviz kuru API entegrasyonu.
// Dolar/Euro ile ödenen abonelikleri (ör. ChatGPT Plus) TL'ye çevirmek için güncel kuru çekiyoruz.
// Birincil kaynak çalışmazsa yedek kaynağa geçiyoruz; o da çalışmazsa sabit yedek kur kullanılıyor.

const PRIMARY_URL = 'https://open.er-api.com/v6/latest/USD';
const BACKUP_URL = 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR';
const TIMEOUT_MS = 8000;

// İnternet yoksa kullanılacak yaklaşık değerler (1 birim = kaç TL).
export const FALLBACK_RATES = { TRY: 1, USD: 51, EUR: 55.5 };

const fetchJson = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

// API'ler "1 USD = x TRY, 1 USD = y EUR" verir. Biz "1 USD = ? TL, 1 EUR = ? TL" istiyoruz.
const toTryRates = (usdRates) => {
  const usdToTry = Number(usdRates?.TRY);
  const usdToEur = Number(usdRates?.EUR);
  if (!(usdToTry > 0) || !(usdToEur > 0)) throw new Error('Kur verisi eksik');
  return { TRY: 1, USD: usdToTry, EUR: usdToTry / usdToEur };
};

export const fetchExchangeRates = async () => {
  try {
    const data = await fetchJson(PRIMARY_URL);
    if (data.result !== 'success') throw new Error('API başarısız yanıt verdi');
    return {
      rates: toTryRates(data.rates),
      updatedAt: new Date(data.time_last_update_unix * 1000).toISOString(),
      source: 'ExchangeRate-API',
    };
  } catch (primaryError) {
    console.log('Birincil kur kaynağı başarısız, yedeğe geçiliyor:', primaryError.message);
    const data = await fetchJson(BACKUP_URL);
    return {
      rates: toTryRates(data.rates),
      updatedAt: new Date(`${data.date}T00:00:00Z`).toISOString(),
      source: 'Frankfurter (ECB)',
    };
  }
};
