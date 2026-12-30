// Etiketli, ikonlu ve hata mesajı gösterebilen metin giriş alanı.
// secure=true verilirse şifre alanı olur ve göz ikonuyla şifre gösterilip gizlenebilir.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, RADIUS, SPACING } from '../constants/theme';

export default function FormInput({ label, icon, error, secure = false, inputRef, style, ...inputProps }) {
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(secure);

  const borderColor = error ? COLORS.danger : isFocused ? COLORS.primary : COLORS.border;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputRow, { borderColor }, inputProps.multiline && styles.multilineRow]}>
        {icon ? (
          <Ionicons
            name={icon}
            size={20}
            color={isFocused ? COLORS.primary : COLORS.textMuted}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          ref={inputRef}
          style={[styles.input, inputProps.multiline && styles.multilineInput]}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={isHidden}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...inputProps}
        />
        {secure ? (
          <Pressable
            onPress={() => setIsHidden((prev) => !prev)}
            hitSlop={10}
            accessibilityLabel={isHidden ? 'Şifreyi göster' : 'Şifreyi gizle'}
          >
            <Ionicons name={isHidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={COLORS.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT.body,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs + 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    minHeight: 50,
  },
  multilineRow: {
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONT.medium,
    color: COLORS.text,
    paddingVertical: SPACING.sm,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  error: {
    color: COLORS.danger,
    fontSize: FONT.small,
    marginTop: SPACING.xs,
  },
});
