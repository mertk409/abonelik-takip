// Firebase'in İngilizce hata kodlarını kullanıcıya gösterilecek Türkçe mesajlara çevirir.

const MESSAGES = {
  'auth/invalid-email': 'E-posta adresi geçersiz.',
  'auth/user-not-found': 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.',
  'auth/wrong-password': 'Şifre hatalı.',
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta adresi zaten kullanılıyor.',
  'auth/weak-password': 'Şifre çok zayıf, en az 6 karakter kullanın.',
  'auth/missing-password': 'Şifre gerekli.',
  'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.',
  'auth/network-request-failed': 'İnternet bağlantısı yok veya sunucuya ulaşılamıyor.',
  'auth/invalid-api-key': 'Firebase ayarları hatalı (API anahtarı). firebaseConfig.js dosyasını kontrol edin.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    'Firebase ayarları hatalı (API anahtarı). firebaseConfig.js dosyasını kontrol edin.',
  'auth/operation-not-allowed':
    'Firebase konsolunda E-posta/Şifre ile girişi etkinleştirmeniz gerekiyor.',
  'auth/configuration-not-found':
    'Firebase konsolunda Authentication bölümünü başlatıp E-posta/Şifre ile girişi etkinleştirin.',
  'auth/missing-email': 'E-posta adresi gerekli.',
  'permission-denied': 'Bu veriye erişim izniniz yok. Firestore kurallarını kontrol edin.',
  unavailable: 'Sunucuya şu anda ulaşılamıyor. İnternet bağlantınızı kontrol edin.',
  'not-found': 'Kayıt bulunamadı.',
};

export const getFirebaseErrorMessage = (error) =>
  MESSAGES[error?.code] ?? 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
