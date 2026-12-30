// Firebase bağlantı ayarları (Firebase Console → Proje ayarları → Web uygulaması)
// Bu değerler gizli bir şifre değildir; verileri firestore.rules dosyasındaki kurallar korur.

export const firebaseConfig = {
  apiKey: 'AIzaSyDrAkvG1Km7NVABG2LDmk6iUmExt1VENZs',
  authDomain: 'sabit-gider.firebaseapp.com',
  projectId: 'sabit-gider',
  storageBucket: 'sabit-gider.firebasestorage.app',
  messagingSenderId: '748462861242',
  appId: '1:748462861242:web:0342fd1bc76f4e8f0e8b83',
};

// Ayarlar doldurulmadıysa uygulama açılışta uyarı ekranı gösterir.
export const isFirebaseConfigured = !Object.values(firebaseConfig).some((value) =>
  String(value).includes('BURAYA')
);
