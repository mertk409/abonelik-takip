// Firebase bağlantısı burada bir kez kurulur; diğer dosyalar auth ve db'yi buradan alır.

import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from '../config/firebaseConfig';

// Uygulama yeniden yüklendiğinde (fast refresh) ikinci kez başlatmamak için kontrol ediyoruz.
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Oturum bilgisini telefonda (AsyncStorage) saklıyoruz.
// Böylece kullanıcı uygulamayı kapatıp açtığında tekrar giriş yapmak zorunda kalmaz.
let auth;
try {
  auth = initializeAuth(app, {
    persistence:
      Platform.OS === 'web' ? browserLocalPersistence : getReactNativePersistence(AsyncStorage),
  });
} catch {
  // initializeAuth daha önce çağrıldıysa hata verir; o durumda mevcut örneği kullanırız.
  auth = getAuth(app);
}

// React Native'de bazı ağlarda (özellikle Android) Firestore'un varsayılan bağlantı yöntemi takılabiliyor.
// Long polling her ağda güvenilir çalışan bağlantı yöntemi olduğu için onu zorunlu kılıyoruz.
let db;
try {
  db = initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  db = getFirestore(app); // fast refresh: zaten başlatılmışsa mevcut örneği kullan
}

export { app, auth, db };
