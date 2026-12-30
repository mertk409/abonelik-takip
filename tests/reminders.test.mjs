// Ödeme hatırlatması planlama mantığının (src/utils/reminders.js) birim testleri. Çalıştırma: npm test
import assert from 'node:assert/strict';
import { getReminderDate, buildReminderTitle, planReminders, MAX_REMINDERS } from '../src/utils/reminders.js';

const d = getReminderDate('2026-12-20', 1);
assert.equal(d.getFullYear(), 2026); assert.equal(d.getMonth(), 11); assert.equal(d.getDate(), 19); assert.equal(d.getHours(), 10);
const d0 = getReminderDate('2027-01-01', 3); // yıl geçişi
assert.equal(d0.getFullYear(), 2026); assert.equal(d0.getMonth(), 11); assert.equal(d0.getDate(), 29);
assert.equal(buildReminderTitle('Netflix', 0), 'Bugün ödeme günü: Netflix');
assert.equal(buildReminderTitle('Netflix', 1), 'Yarın ödeme günü: Netflix');
assert.equal(buildReminderTitle('Kira', 3), '3 gün sonra ödeme: Kira');

const now = new Date(2026, 11, 16, 12, 0); // 16 Aralık 12:00
const expenses = [
  { id: 'a', title: 'A', nextPaymentDate: '2026-12-17', isActive: true },  // hatırlatma 16 Ara 10:00 → geçmiş
  { id: 'b', title: 'B', nextPaymentDate: '2026-12-25', isActive: true },  // 24 Ara 10:00
  { id: 'c', title: 'C', nextPaymentDate: '2026-12-18', isActive: true },  // 17 Ara 10:00
  { id: 'p', title: 'P', nextPaymentDate: '2026-12-30', isActive: false }, // pasif
];
assert.deepEqual(planReminders(expenses, 1, now).map(r => r.expense.id), ['c', 'b']);
assert.deepEqual(planReminders(expenses, 0, now).map(r => r.expense.id), ['a', 'c', 'b']);
const many = Array.from({ length: 80 }, (_, i) => ({ id: String(i), title: 'X', nextPaymentDate: '2027-02-10', isActive: true }));
assert.equal(planReminders(many, 1, now).length, MAX_REMINDERS);
console.log('Hatırlatma testleri geçti ✓');
