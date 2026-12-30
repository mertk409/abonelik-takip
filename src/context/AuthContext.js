// Oturum bilgisini (giriş yapan kullanıcı) tüm uygulamaya dağıtan Context.
// Herhangi bir ekran useAuth() ile kullanıcıya ve login/logout fonksiyonlarına ulaşabilir.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  subscribeToAuthChanges,
} from '../services/authService';

const AuthContext = createContext(null);

// Firebase kullanıcı nesnesinden sadece ihtiyacımız olan alanları alıyoruz.
const toAppUser = (firebaseUser) =>
  firebaseUser
    ? {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Kullanıcı',
      }
    : null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true); // açılışta oturum kontrol ediliyor mu?

  useEffect(() => {
    // Firebase kayıtlı oturumu kontrol eder ve sonucu bu callback ile bildirir.
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      setUser(toAppUser(firebaseUser));
      setInitializing(false);
    });
    return unsubscribe; // bileşen kaldırılınca dinlemeyi bırak (bellek sızıntısını önler)
  }, []);

  const login = useCallback(async (email, password) => {
    const firebaseUser = await loginUser({ email, password });
    setUser(toAppUser(firebaseUser));
  }, []);

  const register = useCallback(async (name, email, password) => {
    const firebaseUser = await registerUser({ name, email, password });
    // updateProfile sonrası isim güncellendiği için kullanıcıyı tekrar set ediyoruz
    setUser(toAppUser(firebaseUser));
  }, []);

  const logout = useCallback(() => logoutUser(), []);

  const value = useMemo(
    () => ({ user, initializing, login, register, logout, resetPassword }),
    [user, initializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth, AuthProvider içinde kullanılmalıdır.');
  return context;
}
