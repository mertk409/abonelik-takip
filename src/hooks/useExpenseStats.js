// Özel hook: istatistikleri useMemo ile hesaplar.
// Sadece giderler, kurlar veya gün aralığı değiştiğinde yeniden hesaplanır (gereksiz hesaplama yapılmaz).

import { useMemo } from 'react';
import { calculateStats } from '../utils/stats';

export default function useExpenseStats(expenses, rates, upcomingDays) {
  return useMemo(
    () => calculateStats(expenses, rates, upcomingDays),
    [expenses, rates, upcomingDays]
  );
}
