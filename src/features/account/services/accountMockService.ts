export function normalizeEthiopianPhone(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('251')) return digits.slice(3);
  if (digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidEthiopianPhone(raw: string) {
  const normalized = normalizeEthiopianPhone(raw);
  return /^9\d{8}$/.test(normalized);
}

export function maskEthiopianPhone(raw: string) {
  const normalized = normalizeEthiopianPhone(raw);
  if (normalized.length !== 9) return '+251';
  return `+251 ${normalized[0]}** *** ${normalized.slice(-3)}`;
}

export async function sendMockOtp(phone: string) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  return {
    success: true,
    phone,
    code: '482193',
    smsPreview: 'Your Bazaar verification code is 482193. This code expires in 5 minutes. Do not share it with anyone.',
    expiresInSeconds: 300,
  };
}

export async function verifyMockOtp(code: string) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (code === '000000') return { success: false, reason: 'expired' as const };
  if (code !== '482193') return { success: false, reason: 'invalid' as const };
  return { success: true };
}

export async function saveMockPaymentMethod() {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return { success: true };
}
