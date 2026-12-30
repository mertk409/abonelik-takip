// Uygulamanın giriş noktası.
// Context sağlayıcıları (Provider) en dışta: böylece içerideki tüm ekranlar bu verilere ulaşabilir.
// Sıralama önemli: ExpenseProvider, kullanıcıyı bilmek için AuthProvider'ın içinde olmalı.

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { PreferencesProvider } from './src/context/PreferencesContext';
import { ExpenseProvider } from './src/context/ExpenseContext';
import AppNavigator from './src/navigation/AppNavigator';
import ConfigMissingScreen from './src/screens/ConfigMissingScreen';
import { isFirebaseConfigured } from './src/config/firebaseConfig';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isFirebaseConfigured ? (
        <AuthProvider>
          <PreferencesProvider>
            <ExpenseProvider>
              <AppNavigator />
            </ExpenseProvider>
          </PreferencesProvider>
        </AuthProvider>
      ) : (
        <ConfigMissingScreen />
      )}
    </SafeAreaProvider>
  );
}
