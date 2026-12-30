// Hesaplama fonksiyonlarının (src/utils) birim testleri. Çalıştırma: npm test
import assert from 'node:assert/strict';
import { addMonths, daysUntil, formatDate, getNextPaymentDate, isValidISODate, getRelativeDayLabel } from '../src/utils/date.js';
import { formatMoney, parseAmount, toMonthlyAmount, convertToTRY } from '../src/utils/money.js';
import { validateExpense, validateRegister, validateLogin, hasErrors } from '../src/utils/validation.js';
import { calculateStats } from '../src/utils/stats.js';

// date
assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
assert.equal(addMonths('2027-02-28', 1, 31), '2027-03-31');
assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
assert.equal(getNextPaymentDate('2026-12-11', 'yearly'), '2027-12-11');
assert.equal(getNextPaymentDate('2026-11-30', 'monthly', 30), '2026-12-30');
assert.equal(isValidISODate('2026-02-30'), false);
assert.equal(isValidISODate('2026-12-11'), true);
assert.equal(daysUntil('2026-12-11', new Date(2026, 11, 11, 23, 59)), 0);
assert.equal(daysUntil('2026-12-18', new Date(2026, 11, 11, 8)), 7);
assert.equal(daysUntil('2026-12-01', new Date(2026, 11, 11)), -10);
assert.equal(formatDate('2027-01-05'), '5 Ocak 2027');
assert.equal(getRelativeDayLabel(-2), '2 gün gecikti');
assert.equal(getRelativeDayLabel(1), 'Yarın');

// money
assert.equal(formatMoney(1234.5), '1.234,50 ₺');
assert.equal(formatMoney(1234567.891), '1.234.567,89 ₺');
assert.equal(formatMoney(20, 'USD'), '$20,00');
assert.equal(formatMoney(0), '0,00 ₺');
assert.equal(parseAmount('149,99'), 149.99);
assert.equal(parseAmount('149.99'), 149.99);
assert.equal(parseAmount('1.299,90'), 1299.9);
assert.ok(Number.isNaN(parseAmount('abc')));
assert.equal(parseAmount('1.299'), 1299);
assert.equal(parseAmount('15.000'), 15000);
assert.equal(parseAmount('1.234.567'), 1234567);
assert.equal(parseAmount('15000'), 15000);
assert.equal(parseAmount(' 99,9 '), 99.9);
assert.ok(Number.isNaN(parseAmount('1.2345')));
assert.ok(Number.isNaN(parseAmount('')));
assert.ok(Number.isNaN(parseAmount('-5')));
assert.ok(Number.isNaN(parseAmount('12,345')));
assert.equal(toMonthlyAmount(1200, 'yearly'), 100);
assert.equal(convertToTRY(10, 'USD', { USD: 51 }), 510);
assert.equal(convertToTRY(10, 'TRY', {}), 10);

// validation
assert.ok(!hasErrors(validateLogin({ email: 'a@b.co', password: 'x' })));
assert.ok(validateLogin({ email: 'a@b', password: '' }).email);
const reg = validateRegister({ name: 'E', email: 'x', password: '123', passwordConfirm: '1' });
assert.deepEqual(Object.keys(reg).sort(), ['email', 'name', 'password', 'passwordConfirm']);
assert.ok(!hasErrors(validateExpense({ title: 'Netflix', amount: '149,99', category: 'video', nextPaymentDate: '2026-12-20' })));
assert.ok(validateExpense({ title: '', amount: '0', category: '', nextPaymentDate: 'x' }).amount);

// stats
const rates = { TRY: 1, USD: 50, EUR: 55 };
const today = new Date(2026, 11, 11);
const expenses = [
  { id: '1', title: 'Netflix', type: 'subscription', category: 'video', amount: 200, currency: 'TRY', billingCycle: 'monthly', nextPaymentDate: '2026-12-13', isActive: true },
  { id: '2', title: 'ChatGPT', type: 'subscription', category: 'software', amount: 20, currency: 'USD', billingCycle: 'monthly', nextPaymentDate: '2026-12-09', isActive: true },
  { id: '3', title: 'Kira', type: 'fixed', category: 'rent', amount: 15000, currency: 'TRY', billingCycle: 'monthly', nextPaymentDate: '2027-01-01', isActive: true },
  { id: '4', title: 'iCloud', type: 'subscription', category: 'cloud', amount: 1200, currency: 'TRY', billingCycle: 'yearly', nextPaymentDate: '2026-12-15', isActive: true },
  { id: '5', title: 'Eski', type: 'subscription', category: 'video', amount: 999, currency: 'TRY', billingCycle: 'monthly', nextPaymentDate: '2026-12-12', isActive: false },
];
const s = calculateStats(expenses, rates, 7, today);
assert.equal(s.monthlyTotal, 200 + 1000 + 15000 + 100);
assert.equal(s.subscriptionTotal, 1300);
assert.equal(s.fixedTotal, 15000);
assert.equal(s.activeCount, 4);
assert.equal(s.inactiveCount, 1);
assert.deepEqual(s.upcoming.map(e => e.id), ['2', '1', '4']);
assert.equal(s.overdueCount, 1);
assert.equal(s.upcomingTotal, 1000 + 200 + 1200);
assert.equal(s.mostExpensive.id, '3');
assert.equal(s.categoryBreakdown[0].category, 'rent');
assert.equal(Math.round(s.categoryBreakdown.reduce((a, c) => a + c.percent, 0)), 100);
assert.equal(calculateStats([], rates).monthlyTotal, 0);
console.log('Tüm testler geçti ✓');
