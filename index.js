import { registerRootComponent } from 'expo';
import { LogBox } from 'react-native';

import App from './App';

// Expo Go, expo-notifications yüklenirken "push bildirimleri Expo Go'da yok" uyarısı basar.
// Bu uygulama push değil, yalnızca yerel (planlanmış) bildirim kullanır ve yerel bildirimler
// Expo Go'da çalışır. Bu yüzden konuyla ilgisiz bu uyarıyı ekrandaki uyarı kutusunda
// göstermiyoruz (terminalde yine görünür).
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications (remote notifications) functionality',
  '[expo-notifications] Push notifications (remote notifications) are unavailable in Expo Go',
]);

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
