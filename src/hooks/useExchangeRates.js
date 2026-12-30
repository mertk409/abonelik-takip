// Özel hook: döviz kurlarını API'den çeker, 6 saat önbellekte (AsyncStorage) tutar.
// loading / error durumlarını da yönetir.

import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchExchangeRates, FALLBACK_RATES } from '../services/currencyService';

const CACHE_KEY = 'exchange_rates_cache';
const CACHE_DURATION_MS = 6 * 60 * 60 * 1000; // 6 saat

const readCache = async () => {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

// Kur verisini önbellekten ya da API'den getirir. State'e dokunmaz, sadece sonuç döndürür.
const loadRateData = async (forceRefresh) => {
  const cached = await readCache();
  const isCacheFresh = cached && Date.now() - cached.fetchedAt < CACHE_DURATION_MS;
  if (!forceRefresh && isCacheFresh) return { data: cached, error: null };

  try {
    const fresh = await fetchExchangeRates();
    const payload = { ...fresh, fetchedAt: Date.now() };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    return { data: payload, error: null };
  } catch (e) {
    console.log('Kur alınamadı:', e.message);
    // API'ye ulaşılamazsa eski önbelleği (varsa) kullan
    return { data: cached, error: 'Güncel kur alınamadı. Son bilinen kur kullanılıyor.' };
  }
};

export default function useExchangeRates() {
  const [rateData, setRateData] = useState({
    rates: FALLBACK_RATES,
    updatedAt: null,
    source: 'Varsayılan (çevrimdışı)',
    isFallback: true,
  });
  const [loading, setLoading] = useState(true); // açılışta zaten yükleniyor
  const [error, setError] = useState(null);

  const applyResult = useCallback(({ data, error: loadError }) => {
    if (data) setRateData({ ...data, isFallback: false });
    setError(loadError);
    setLoading(false);
  }, []);

  // Ekran ilk açıldığında bir kez çalışır
  useEffect(() => {
    let isActive = true; // bileşen kapanırsa sonucu yok say
    loadRateData(false).then((result) => {
      if (isActive) applyResult(result);
    });
    return () => {
      isActive = false;
    };
  }, [applyResult]);

  // Kullanıcı yenile dediğinde (aşağı çekme / buton) önbelleği atlayıp API'den çek
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    applyResult(await loadRateData(true));
  }, [applyResult]);

  // Aynı nesneyi döndürmek için useMemo: değerler değişmedikçe kullanan bileşenler gereksiz yere yenilenmez
  return useMemo(
    () => ({ ...rateData, loading, error, refresh }),
    [rateData, loading, error, refresh]
  );
}
