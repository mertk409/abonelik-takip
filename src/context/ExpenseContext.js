// Gider/abonelik verilerini ve CRUD fonksiyonlarını tüm ekranlara dağıtan Context.
// Firestore'u gerçek zamanlı dinler: bir kayıt eklenince/silinince tüm ekranlar otomatik güncellenir.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import useExchangeRates from '../hooks/useExchangeRates';
import {
  subscribeToExpenses,
  createExpense,
  updateExpense as updateExpenseInDb,
  deleteExpense as deleteExpenseInDb,
} from '../services/expenseService';
import { getNextPaymentDate, todayISO } from '../utils/date';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';

const ExpenseContext = createContext(null);

const MAX_HISTORY = 12; // detay ekranında tutulan son ödeme sayısı
const EMPTY_LIST = []; // sabit referans: her render'da yeni dizi oluşmasın
const INITIAL_DATA = { ownerUid: null, expenses: EMPTY_LIST, error: null };

// Veritabanı hiç oluşturulmamışsa Firestore 'not-found' / 'failed-precondition' döndürür.
const getListenErrorMessage = (err) =>
  err?.code === 'not-found' || err?.code === 'failed-precondition'
    ? 'Firestore veritabanı bulunamadı. Firebase konsolunda "Firestore Database" oluşturduğundan emin ol.'
    : getFirebaseErrorMessage(err);

export function ExpenseProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;

  // Verinin hangi kullanıcıya ait olduğunu da saklıyoruz (ownerUid).
  // Böylece çıkış yapılınca veya hesap değişince eski kullanıcının verisi asla gösterilmez.
  const [data, setData] = useState(INITIAL_DATA);

  const exchange = useExchangeRates();

  // Kullanıcı değiştiğinde (giriş/çıkış) Firestore dinleyicisini yeniden kur
  useEffect(() => {
    if (!uid) return undefined;

    const unsubscribe = subscribeToExpenses(
      uid,
      (items) => setData({ ownerUid: uid, expenses: items, error: null }),
      (err) => {
        console.log('Firestore dinleme hatası:', err.code);
        setData({ ownerUid: uid, expenses: EMPTY_LIST, error: getListenErrorMessage(err) });
      }
    );

    // Temizlik: kullanıcı değişince / çıkışta eski dinleyiciyi kapat ve eski veriyi sil
    return () => {
      unsubscribe();
      setData(INITIAL_DATA);
    };
  }, [uid]);

  // State'ten türetilen değerler
  const isDataForCurrentUser = Boolean(uid) && data.ownerUid === uid;
  const expenses = isDataForCurrentUser ? data.expenses : EMPTY_LIST;
  const loading = Boolean(uid) && !isDataForCurrentUser; // ilk veri gelene kadar yükleniyor
  const error = isDataForCurrentUser ? data.error : null;

  const addExpense = useCallback((expenseData) => createExpense(uid, expenseData), [uid]);

  const updateExpense = useCallback(
    (id, expenseData) => updateExpenseInDb(uid, id, expenseData),
    [uid]
  );

  const deleteExpense = useCallback((id) => deleteExpenseInDb(uid, id), [uid]);

  // "Ödendi" işaretlenince sonraki ödeme tarihi bir dönem ileri alınır ve geçmişe eklenir.
  const markAsPaid = useCallback(
    (expense) => {
      const nextPaymentDate = getNextPaymentDate(
        expense.nextPaymentDate,
        expense.billingCycle,
        expense.billingDay
      );
      const paymentHistory = [
        {
          paidOn: todayISO(),
          dueDate: expense.nextPaymentDate,
          amount: expense.amount,
          currency: expense.currency,
        },
        ...(expense.paymentHistory ?? []),
      ].slice(0, MAX_HISTORY);

      return updateExpenseInDb(uid, expense.id, {
        nextPaymentDate,
        lastPaidDate: todayISO(),
        paymentHistory,
      }).then(() => nextPaymentDate);
    },
    [uid]
  );

  const getExpenseById = useCallback((id) => expenses.find((e) => e.id === id), [expenses]);

  const value = useMemo(
    () => ({
      expenses,
      loading,
      error,
      addExpense,
      updateExpense,
      deleteExpense,
      markAsPaid,
      getExpenseById,
      rates: exchange.rates,
      exchange,
    }),
    [expenses, loading, error, addExpense, updateExpense, deleteExpense, markAsPaid, getExpenseById, exchange]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) throw new Error('useExpenses, ExpenseProvider içinde kullanılmalıdır.');
  return context;
}
