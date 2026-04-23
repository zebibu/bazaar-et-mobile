export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function normalizeEthiopianPhone(value: string) {
  const digits = value.replace(/[^\d]/g, '');

  if (digits.startsWith('251') && digits.length === 12) {
    return `+${digits}`;
  }

  if (digits.startsWith('09') && digits.length === 10) {
    return `+251${digits.slice(1)}`;
  }

  if (digits.startsWith('9') && digits.length === 9) {
    return `+251${digits}`;
  }

  return value.trim();
}

export function isEthiopianPhone(value: string) {
  return /^\+2519\d{8}$/.test(normalizeEthiopianPhone(value));
}

export function maskPhone(value: string) {
  const normalized = normalizeEthiopianPhone(value);
  if (!/^\+2519\d{8}$/.test(normalized)) return normalized;
  return `${normalized.slice(0, 6)} ** *** ${normalized.slice(-3)}`;
}

export function passwordError(password: string) {
  if (!password.trim()) return 'Enter your password.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return '';
}
