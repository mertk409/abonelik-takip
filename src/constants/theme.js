// Uygulamanın tüm renk, boşluk ve yazı boyutu değerleri tek yerde tutulur.
// Böylece tasarımı değiştirmek istediğimizde tek dosyayı düzenlemek yeterli olur.

export const COLORS = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#EEF2FF',
  background: '#F4F5FA',
  surface: '#FFFFFF',
  text: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  success: '#16A34A',
  successLight: '#DCFCE7',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  white: '#FFFFFF',
  overlay: 'rgba(17, 24, 39, 0.45)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const FONT = {
  small: 12,
  body: 14,
  medium: 16,
  large: 18,
  title: 22,
  hero: 30,
};

export const SHADOW = {
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};
