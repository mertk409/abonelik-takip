// Özel (custom) hook: useState gibi çalışır ama değeri telefonda (AsyncStorage) saklar.
// Uygulama kapatılıp açılsa bile ayarlar korunur.

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1) İlk açılışta kayıtlı değeri oku
  useEffect(() => {
    let isActive = true; // bileşen kapanırsa state güncellemeyi engellemek için
    AsyncStorage.getItem(key)
      .then((stored) => {
        if (isActive && stored !== null) setValue(JSON.parse(stored));
      })
      .catch((error) => console.log('Ayar okunamadı:', error))
      .finally(() => {
        if (isActive) setIsLoaded(true);
      });
    return () => {
      isActive = false;
    };
  }, [key]);

  // 2) Değer her değiştiğinde kaydet (okuma bitmeden yazıp eski değeri ezmemek için isLoaded kontrolü)
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(key, JSON.stringify(value)).catch((error) =>
      console.log('Ayar kaydedilemedi:', error)
    );
  }, [key, value, isLoaded]);

  return [value, setValue, isLoaded];
}
