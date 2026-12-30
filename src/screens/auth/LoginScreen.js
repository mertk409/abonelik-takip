// Giriş ekranı: e-posta + şifre ile Firebase Authentication üzerinden giriş.

import { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FormInput from '../../components/FormInput';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { hasErrors, isValidEmail, validateLogin } from '../../utils/validation';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { COLORS, FONT, RADIUS, SPACING } from '../../constants/theme';

export default function LoginScreen({ navigation }) {
  const { login, resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const passwordRef = useRef(null); // "İleri" tuşuna basınca şifre alanına geçmek için

  const handleLogin = async () => {
    const validationErrors = validateLogin({ email, password });
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setSubmitting(true);
    try {
      await login(email, password);
      // Başarılı girişte AppNavigator kullanıcıyı otomatik olarak ana ekrana yönlendirir.
    } catch (error) {
      Alert.alert('Giriş başarısız', getFirebaseErrorMessage(error));
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!isValidEmail(email)) {
      setErrors({ email: 'Şifre sıfırlama için önce e-posta adresinizi yazın.' });
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('E-posta gönderildi', 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    } catch (error) {
      Alert.alert('Hata', getFirebaseErrorMessage(error));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Ionicons name="wallet" size={44} color={COLORS.white} />
          </View>
          <Text style={styles.title}>Abonelik Takip</Text>
          <Text style={styles.subtitle}>
            Sabit giderlerini ve dijital aboneliklerini tek yerden yönet.
          </Text>

          <View style={styles.form}>
            <FormInput
              label="E-posta"
              icon="mail-outline"
              placeholder="ornek@mail.com"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <FormInput
              label="Şifre"
              icon="lock-closed-outline"
              placeholder="Şifreniz"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              secure
              inputRef={passwordRef}
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />

            <Pressable onPress={handleForgotPassword} style={styles.forgot} hitSlop={8}>
              <Text style={styles.link}>Şifremi unuttum</Text>
            </Pressable>

            <AppButton title="Giriş Yap" icon="log-in-outline" onPress={handleLogin} loading={submitting} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Hesabın yok mu?</Text>
            <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
              <Text style={styles.link}> Kayıt ol</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.lg + 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT.hero - 2,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xxl,
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: -SPACING.sm,
    marginBottom: SPACING.lg,
  },
  link: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: FONT.body,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
  },
});
