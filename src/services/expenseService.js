// Gider/abonelik kayıtlarının Firestore CRUD işlemleri.
// Veri yapısı: users/{uid}/expenses/{expenseId}
// Her kullanıcı sadece kendi alt koleksiyonunu görebilir (bkz. README → Firestore kuralları).

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const expensesCollection = (uid) => collection(db, 'users', uid, 'expenses');
const expenseDoc = (uid, expenseId) => doc(db, 'users', uid, 'expenses', expenseId);

// READ (listeleme): Gerçek zamanlı dinleme. Veri değiştikçe onData tekrar çağrılır.
export const subscribeToExpenses = (uid, onData, onError) => {
  const q = query(expensesCollection(uid), orderBy('nextPaymentDate', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    onError
  );
};

// CREATE
export const createExpense = (uid, data) =>
  addDoc(expensesCollection(uid), {
    ...data,
    paymentHistory: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

// UPDATE
export const updateExpense = (uid, expenseId, data) =>
  updateDoc(expenseDoc(uid, expenseId), { ...data, updatedAt: serverTimestamp() });

// DELETE
export const deleteExpense = (uid, expenseId) => deleteDoc(expenseDoc(uid, expenseId));
