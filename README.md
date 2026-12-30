# Abonelik Takip — Sabit Gider ve Dijital Abonelik Takip Uygulaması

Netflix, Spotify, ChatGPT gibi dijital abonelikleri ve kira, fatura, internet gibi sabit giderleri tek yerden takip eden React Native (Expo) uygulaması.

**Geliştiren:** Mert · Mobil Uygulama Programlama dersi projesi

## Özellikler

- **Giriş / kayıt / şifre sıfırlama** (Firebase Authentication). Oturum telefonda saklanır, uygulama kapanınca çıkış olmaz.
- **CRUD:** Abonelik veya sabit gider ekleme, listeleme, düzenleme ve silme (Cloud Firestore, gerçek zamanlı).
- **Özet ekranı:** Aylık/yıllık toplam gider, abonelik ve sabit gider toplamları, en yüksek kalem, yaklaşan ve gecikmiş ödemeler, kategori dağılımı.
- **Döviz desteği:** USD/EUR ile ödenen abonelikler canlı kur API'siyle TL'ye çevrilir. Kur 6 saat önbellekte tutulur. İnternet yoksa son bilinen kur kullanılır.
- **"Ödendi" işaretleme:** Sonraki ödeme tarihi otomatik olarak bir ay/yıl ileri alınır ve ödeme geçmişine eklenir.
- **Arama, filtre ve sıralama:** Tür, isim, tarih ve tutara göre.
- **Hazır şablonlar:** Netflix, Spotify, Kira, Elektrik gibi kayıtlar tek dokunuşla doldurulur.
- **Ödeme hatırlatmaları:** Ödeme gününden 0, 1 veya 3 gün önce saat 10:00'da yerel bildirim gelir. Bildirime dokununca ilgili kaydın detayı açılır. Ayarlar'dan test bildirimi gönderilebilir.
- **Ayarlar:** Yaklaşan ödeme aralığı (3/7/14/30 gün), pasif kayıtları gösterme, bildirimler ve kurları yenileme. Tercihler telefonda saklanır.

## Teknolojiler

| Alan | Kullanılan |
|---|---|
| Çatı | React Native 0.88 · Expo SDK 58 · React 19 |
| Navigasyon | React Navigation 7 (Native Stack + Bottom Tabs) |
| Kimlik doğrulama | Firebase Authentication (E-posta/Şifre) |
| Veritabanı | Cloud Firestore (gerçek zamanlı) |
| Harici API | ExchangeRate-API (yedek: Frankfurter / ECB) |
| Yerel depolama | AsyncStorage |
| Bildirimler | expo-notifications (yerel, planlanmış bildirim) |
| State yönetimi | React Context API + Hooks |

## Kurulum

### 1. Bağımlılıkları yükle

```bash
npm install
```

### 2. Firebase

Proje, geliştiricinin Firebase projesine (`sabit-gider`) bağlı olarak teslim edildi; `src/config/firebaseConfig.js` dolu. **Ek bir ayar yapmadan 3. adıma geçebilirsiniz.**

Uygulamayı kendi Firebase projenize bağlamak isterseniz:

1. [console.firebase.google.com](https://console.firebase.google.com) adresinden **yeni proje** oluştur. Google Analytics kapalı olabilir.
2. **Authentication** → *Başlayın* → **Sign-in method** sekmesinde **E-posta/Şifre**'yi etkinleştir.
3. **Firestore Database** → *Veritabanı oluştur*. Sürüm sorulursa **Standard**'ı seç, Database ID'yi **`(default)`** olarak bırak. Konum olarak `eur3` veya bir `europe-west` bölgesi seç, ardından **production mode**'u seç.
4. Firestore → **Kurallar (Rules)** sekmesine `firestore.rules` dosyasının içeriğini yapıştır ve **Yayınla**'ya bas.
5. Proje ayarları (⚙️) → **Genel** → *Uygulamalarınız* → **Web** simgesine (`</>`) tıkla. Bir isim ver ve kaydet.
6. Gösterilen `firebaseConfig` değerlerini **`src/config/firebaseConfig.js`** dosyasına yapıştır.

> Ayarlar doldurulmadan uygulama açılırsa bu adımları gösteren bir uyarı ekranı çıkar.

### 3. Çalıştır

```bash
npx expo start
```

- Telefona **Expo Go** uygulamasını kur (Play Store / App Store). Güncel sürüm olduğundan emin ol.
- Terminaldeki QR kodu Expo Go ile okut. Bilgisayar ve telefon aynı Wi-Fi ağında olmalı.
- Aynı ağda değilsen ya da bağlanamıyorsan: önce `npx expo login` ile Expo hesabına giriş yap, sonra `npx expo start --tunnel`
- Android emülatör için: `npx expo start` komutunu çalıştırdıktan sonra `a` tuşuna bas.

### Kod kontrolü ve testler

```bash
npm run lint   # ESLint ile statik kod analizi
npm test       # src/utils hesaplama fonksiyonlarının birim testleri
```

## Klasör yapısı

```
App.js                      → Giriş noktası, Context Provider'lar
src/
├── config/firebaseConfig.js → Firebase bağlantı ayarları
├── services/               → Dış dünya ile konuşan katman
│   ├── firebase.js         → Firebase başlatma (auth + db)
│   ├── authService.js      → Giriş / kayıt / çıkış / şifre sıfırlama
│   ├── expenseService.js   → Firestore CRUD (create, read, update, delete)
│   ├── currencyService.js  → Döviz kuru REST API
│   └── notificationService.js → Bildirim izni, hatırlatma planlama ve iptal
├── context/                → Uygulama genelinde paylaşılan state
│   ├── AuthContext.js      → Oturum bilgisi
│   ├── ExpenseContext.js   → Kayıtlar + CRUD fonksiyonları + kurlar
│   └── PreferencesContext.js → Kullanıcı tercihleri
├── hooks/                  → Özel (custom) hook'lar
│   ├── useExchangeRates.js → Kur çekme + önbellek
│   ├── useExpenseStats.js  → İstatistik hesaplama (useMemo)
│   ├── usePersistentState.js → AsyncStorage'a kaydedilen useState
│   └── usePaymentReminders.js → Kayıtlar değişince hatırlatmaları yeniden planlar
├── navigation/
│   ├── AppNavigator.js     → Stack: giriş akışı / ana akış
│   └── MainTabs.js         → Alt sekmeler: Özet, Giderlerim, Ayarlar
├── screens/                → Ekranlar
│   ├── auth/LoginScreen.js, auth/RegisterScreen.js
│   ├── DashboardScreen.js, ExpenseListScreen.js
│   ├── ExpenseFormScreen.js, ExpenseDetailScreen.js
│   ├── SettingsScreen.js, ConfigMissingScreen.js
├── components/             → Tekrar kullanılabilir bileşenler
│   ├── AppButton, FormInput, ChipGroup, OptionPickerModal
│   ├── ExpenseCard, StatCard, CategoryBreakdown
│   └── EmptyState, LoadingView, SectionHeader
├── utils/                  → Saf yardımcı fonksiyonlar (tarih, para, doğrulama, istatistik, hatırlatma)
└── constants/              → Tema (renkler, boşluklar) ve seçenekler (kategoriler vb.)
tests/                      → Birim testleri (npm test)
```

## Firestore veri modeli

```
users/{uid}
  name, email, createdAt

users/{uid}/expenses/{expenseId}
  title           : "Netflix"
  type            : "subscription" | "fixed"
  category        : "video" | "music" | "rent" | ...
  amount          : 229.99
  currency        : "TRY" | "USD" | "EUR"
  billingCycle    : "monthly" | "yearly"
  nextPaymentDate : "2026-12-15"   (YYYY-AA-GG metni)
  billingDay      : 15
  isActive        : true
  note            : "Aile paketi"
  lastPaidDate    : "2026-11-15"
  paymentHistory  : [{ paidOn, dueDate, amount, currency }]  (en fazla 12)
  createdAt, updatedAt
```
