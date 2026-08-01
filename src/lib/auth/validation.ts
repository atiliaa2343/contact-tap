const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (EMAIL_PATTERN.test(email)) {
    return null;
  }
  return 'Enter a valid email address.';
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password needs at least one number.';
  }
  if (!/[a-zA-Z]/.test(password)) {
    return 'Password needs at least one letter.';
  }
  return null;
}
