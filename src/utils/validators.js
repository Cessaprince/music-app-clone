// src/utils/validators.js
// Small helpers used by the Login and Register forms.
// Keeping them in one file means both forms follow exactly the same rules.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// true when the text looks like an email: something@something.com
export const isValidEmail = (value) => EMAIL_REGEX.test(value.trim())

// keeps only the digits: "0902-389-9735" becomes "09023899735"
// we save and compare phone numbers in this cleaned form
export const normalizePhone = (value) => value.replace(/\D/g, '')

// 10 to 15 digits covers local numbers (0902...) and international ones (234902...)
export const isValidPhone = (value) => {
  const digits = normalizePhone(value)
  return digits.length >= 10 && digits.length <= 15
}

// returns an error message, or an empty string '' when the password is fine
export const getPasswordError = (value) => {
  if (!value) return 'Enter a password'
  if (value.length < 8) return 'Use at least 8 characters'
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Use at least one letter and one number'
  return ''
}