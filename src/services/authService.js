// Kimlik doğrulama (login / kayıt / çıkış) işlemleri.
// Ekranlar Firebase'i doğrudan çağırmaz; bu servis üzerinden çağırır (katmanlı mimari).

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

export const registerUser = async ({ name, email, password }) => {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: name.trim() });

  // Kullanıcının profil bilgisini Firestore'a da yazıyoruz: users/{uid}
  // Bekletmiyoruz; yazma gecikse bile kayıt işlemi tamamlanmış sayılır.
  setDoc(doc(db, 'users', credential.user.uid), {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    createdAt: serverTimestamp(),
  }).catch((error) => console.log('Profil kaydedilemedi:', error.code));

  return credential.user;
};

export const loginUser = async ({ email, password }) => {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
};

export const logoutUser = () => signOut(auth);

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

// Oturum durumu her değiştiğinde (giriş/çıkış) callback çağrılır. Dinlemeyi bırakan fonksiyonu döndürür.
export const subscribeToAuthChanges = (callback) => onAuthStateChanged(auth, callback);
