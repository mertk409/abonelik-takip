// Ana navigasyon yapısı.
// Kullanıcı giriş yapmamışsa: Login → Register
// Giriş yapmışsa: MainTabs (Özet / Giderlerim / Ayarlar) + ExpenseForm + ExpenseDetail
// Oturum durumu değişince (login/logout) React Navigation doğru ekran grubunu otomatik gösterir.

import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoadingView from '../components/LoadingView';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import MainTabs from './MainTabs';
import ExpenseFormScreen from '../screens/ExpenseFormScreen';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import { COLORS } from '../constants/theme';

const Stack = createNativeStackNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
  },
};

export default function AppNavigator() {
  const { user, initializing } = useAuth();

  // Firebase kayıtlı oturumu kontrol ederken yükleniyor ekranı göster
  if (initializing) return <LoadingView message="Oturum kontrol ediliyor..." />;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerTintColor: COLORS.primary,
          headerTitleStyle: { color: COLORS.text, fontWeight: '700' },
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="ExpenseForm" component={ExpenseFormScreen} options={{ title: 'Yeni Kayıt' }} />
            <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} options={{ title: 'Detay' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Kayıt Ol' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
