// Kayıt ekranı: ad, e-posta ve şifre ile yeni hesap oluşturur.

import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FormInput from '../../components/FormInput';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { hasErrors, validateRegister } from '../../utils/validation';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { COLORS, FONT, SPACING } from '../../constants/theme';

const INITIAL_FORM = { name: '', email: '', password: '', passwordConfirm: '' };

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const headerHeight = useHeaderHeight(); // klavye açılınca üst başlık kadar kaydırma payı
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  // Tek bir fonksiyonla formdaki herhangi bir alanı güncelle
  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleRegister = async () => {
    const validationErrors = validateRegister(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      // Kayıt sonrası kullanıcı otomatik giriş yapmış olur, AppNavigator ana ekrana geçirir.
    } catch (error) {
      Alert.alert('Kayıt başarısız', getFirebaseErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={headerHeight}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + SPACING.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Hesap oluştur</Text>
        <Text style={styles.subtitle}>Birkaç saniyede kaydol, giderlerini takip etmeye başla.</Text>

        <FormInput
          label="Ad Soyad"
          icon="person-outline"
          placeholder="Adınız"
          value={form.name}
          onChangeText={(text) => updateField('name', text)}
          error={errors.name}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <FormInput
          label="E-posta"
          icon="mail-outline"
          placeholder="ornek@mail.com"
          value={form.email}
          onChangeText={(text) => updateField('email', text)}
          error={errors.email}
          inputRef={emailRef}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <FormInput
          label="Şifre"
          icon="lock-closed-outline"
          placeholder="En az 6 karakter"
          value={form.password}
          onChangeText={(text) => updateField('password', text)}
          error={errors.password}
          secure
          inputRef={passwordRef}
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
        />
        <FormInput
          label="Şifre (tekrar)"
          icon="lock-closed-outline"
          placeholder="Şifrenizi tekrar yazın"
          value={form.passwordConfirm}
          onChangeText={(text) => updateField('passwordConfirm', text)}
          error={errors.passwordConfirm}
          secure
          inputRef={confirmRef}
          returnKeyType="done"
          onSubmitEditing={handleRegister}
        />

        <AppButton
          title="Kayıt Ol"
          icon="person-add-outline"
          onPress={handleRegister}
          loading={submitting}
          style={styles.button}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Zaten hesabın var mı?</Text>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text style={styles.link}> Giriş yap</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.xl,
  },
  title: {
    fontSize: FONT.title + 2,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT.body,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  button: {
    marginTop: SPACING.sm,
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
  link: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: FONT.body,
  },
});
