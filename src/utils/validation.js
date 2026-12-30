// Form doğrulama fonksiyonları. Her biri { alanAdı: 'hata mesajı' } şeklinde bir nesne döndürür.
// Nesne boşsa form geçerlidir.

import { parseAmount } from './money';
import { isValidISODate } from './date';

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const hasErrors = (errors) => Object.keys(errors).length > 0;

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!email.trim()) errors.email = 'E-posta adresi gerekli.';
  else if (!isValidEmail(email)) errors.email = 'Geçerli bir e-posta adresi girin.';
  if (!password) errors.password = 'Şifre gerekli.';
  return errors;
};

export const validateRegister = ({ name, email, password, passwordConfirm }) => {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Adınız en az 2 karakter olmalı.';
  if (!email.trim()) errors.email = 'E-posta adresi gerekli.';
  else if (!isValidEmail(email)) errors.email = 'Geçerli bir e-posta adresi girin.';
  if (password.length < 6) errors.password = 'Şifre en az 6 karakter olmalı.';
  if (passwordConfirm !== password) errors.passwordConfirm = 'Şifreler eşleşmiyor.';
  return errors;
};

export const validateExpense = ({ title, amount, category, nextPaymentDate }) => {
  const errors = {};
  if (!title.trim()) errors.title = 'Bir isim girin (ör. Netflix, Kira).';
  else if (title.trim().length > 40) errors.title = 'İsim en fazla 40 karakter olabilir.';

  const parsed = parseAmount(amount);
  if (!amount.trim()) errors.amount = 'Tutar gerekli.';
  else if (Number.isNaN(parsed)) errors.amount = 'Geçerli bir tutar girin (ör. 149,99).';
  else if (parsed <= 0) errors.amount = 'Tutar sıfırdan büyük olmalı.';
  else if (parsed > 1000000) errors.amount = 'Tutar çok yüksek görünüyor.';

  if (!category) errors.category = 'Bir kategori seçin.';
  if (!isValidISODate(nextPaymentDate)) errors.nextPaymentDate = 'Geçerli bir tarih seçin.';
  return errors;
};
