// Giriş yaptıktan sonraki alt sekme (bottom tab) menüsü: Özet, Giderlerim, Ayarlar.
// Ödeme hatırlatma bildirimleri de burada başlatılır.

import { Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import DashboardScreen from '../screens/DashboardScreen';
import ExpenseListScreen from '../screens/ExpenseListScreen';
import SettingsScreen from '../screens/SettingsScreen';
import usePaymentReminders from '../hooks/usePaymentReminders';
import { COLORS } from '../constants/theme';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Dashboard: ['pie-chart', 'pie-chart-outline'],
  ExpenseList: ['list', 'list-outline'],
  Settings: ['settings', 'settings-outline'],
};

export default function MainTabs() {
  // Giriş yapılmışken ödeme hatırlatmalarını yönetir (çıkışta hepsini iptal eder)
  usePaymentReminders();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const [activeIcon, inactiveIcon] = TAB_ICONS[route.name];
          return <Ionicons name={focused ? activeIcon : inactiveIcon} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: COLORS.background },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={({ navigation }) => ({
          title: 'Özet',
          headerRight: () => (
            <Pressable
              onPress={() => navigation.navigate('ExpenseForm')}
              hitSlop={10}
              style={{ marginRight: 16 }}
              accessibilityLabel="Yeni kayıt ekle"
            >
              <Ionicons name="add-circle" size={30} color={COLORS.primary} />
            </Pressable>
          ),
        })}
      />
      <Tab.Screen name="ExpenseList" component={ExpenseListScreen} options={{ title: 'Giderlerim' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ayarlar' }} />
    </Tab.Navigator>
  );
}
