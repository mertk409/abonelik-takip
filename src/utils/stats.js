// Özet ekranındaki tüm hesaplamalar burada yapılır.
// Saf (pure) bir fonksiyondur: aynı girdiye her zaman aynı çıktıyı verir, bu yüzden kolayca test edilebilir.

import { convertToTRY, toMonthlyAmount } from './money';
import { daysUntil } from './date';

export function calculateStats(expenses, rates, upcomingDays = 7, today = new Date()) {
  const activeExpenses = expenses.filter((e) => e.isActive !== false);

  // Her kalemin aylık TL karşılığını bir kere hesapla
  const withMonthly = activeExpenses.map((e) => ({
    ...e,
    monthlyTRY: convertToTRY(toMonthlyAmount(e.amount, e.billingCycle), e.currency, rates),
  }));

  let monthlyTotal = 0;
  let subscriptionTotal = 0;
  let fixedTotal = 0;
  const totalsByCategory = {};

  withMonthly.forEach((e) => {
    monthlyTotal += e.monthlyTRY;
    if (e.type === 'subscription') subscriptionTotal += e.monthlyTRY;
    else fixedTotal += e.monthlyTRY;
    totalsByCategory[e.category] = (totalsByCategory[e.category] ?? 0) + e.monthlyTRY;
  });

  const categoryBreakdown = Object.entries(totalsByCategory)
    .map(([category, total]) => ({
      category,
      total,
      percent: monthlyTotal > 0 ? (total / monthlyTotal) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Belirlenen gün sayısı içinde (ve gecikmiş) ödemeler
  const upcoming = withMonthly
    .map((e) => ({ ...e, daysLeft: daysUntil(e.nextPaymentDate, today) }))
    .filter((e) => e.daysLeft <= upcomingDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const upcomingTotal = upcoming.reduce(
    (sum, e) => sum + convertToTRY(e.amount, e.currency, rates),
    0
  );

  const mostExpensive = withMonthly.reduce(
    (max, e) => (!max || e.monthlyTRY > max.monthlyTRY ? e : max),
    null
  );

  return {
    monthlyTotal,
    yearlyTotal: monthlyTotal * 12,
    subscriptionTotal,
    fixedTotal,
    activeCount: activeExpenses.length,
    inactiveCount: expenses.length - activeExpenses.length,
    categoryBreakdown,
    upcoming,
    upcomingTotal,
    overdueCount: upcoming.filter((e) => e.daysLeft < 0).length,
    mostExpensive,
  };
}
