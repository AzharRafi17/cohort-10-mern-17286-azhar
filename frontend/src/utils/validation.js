// Client-side form checks. They mirror the backend zod rules so users get instant feedback;
// the backend still validates everything.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 6;

function validateEmail(email) {
  if (!email.trim()) return 'Email is required';
  if (!EMAIL_PATTERN.test(email.trim())) return 'Please enter a valid email address';
  return '';
}

/** Removes empty messages so `Object.keys(errors).length === 0` means "valid". */
function onlyErrors(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

export function validateLogin({ email, password }) {
  return onlyErrors({
    email: validateEmail(email),
    password: password ? '' : 'Password is required',
  });
}

export function validateSignup({ name, email, password }) {
  let passwordError = '';
  if (!password) passwordError = 'Password is required';
  else if (password.length < MIN_PASSWORD_LENGTH) {
    passwordError = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }

  return onlyErrors({
    name: name.trim() ? '' : 'Name is required',
    email: validateEmail(email),
    password: passwordError,
  });
}
