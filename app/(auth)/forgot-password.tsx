import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthScaffold } from '../../src/components/auth/AuthScaffold';
import { PhoneInput } from '../../src/components/auth/PhoneInput';
import { AppInput } from '../../src/components/shared/AppInput';
import { Btn } from '../../src/components/shared/AppButton';
import { authApi } from '../../src/services/api';
import { useApp } from '../../src/context/AppContext';
import { Fonts } from '../../src/constants/typography';
import { isEmail, isEthiopianPhone, normalizeEthiopianPhone } from '../../src/features/auth/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { sendPhoneOtp } = useApp();
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email,   setEmail]   = useState('');
  const [phone, setPhone] = useState('');
  const [sent,    setSent]    = useState(false);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (method === 'email') {
      const normalizedEmail = email.trim().toLowerCase();
      if (!isEmail(normalizedEmail)) {
        setError('Enter a valid email address.');
        return;
      }

      setLoading(true);
      setError('');
      const res = await authApi.resetPassword(normalizedEmail);
      setLoading(false);
      if (!res.success) {
        setError(typeof res.error === 'string' ? res.error : 'Could not send reset link.');
        return;
      }
      setEmail(normalizedEmail);
      setSent(true);
      return;
    }

    if (!isEthiopianPhone(phone)) {
      setError('Enter a valid Ethiopian mobile number.');
      return;
    }

    setLoading(true);
    setError('');
    const normalizedPhone = normalizeEthiopianPhone(phone);
    const result = await sendPhoneOtp(normalizedPhone, false);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    router.push({
      pathname: '/(auth)/otp-verification',
      params: {
        flow: 'recovery',
        phone: normalizedPhone,
      },
    });
  };

  return (
    <AuthScaffold
      showBack
      title="Recover your account"
      subtitle="Choose email or phone recovery. Email sends a reset link. Phone sends a 6-digit code."
    >
      <View style={styles.methodSwitcher}>
        <TouchableOpacity style={[styles.methodButton, method === 'email' ? styles.methodActive : undefined]} onPress={() => setMethod('email')}>
          <Text style={[styles.methodText, method === 'email' ? styles.methodTextActive : undefined]}>Email</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.methodButton, method === 'phone' ? styles.methodActive : undefined]} onPress={() => setMethod('phone')}>
          <Text style={[styles.methodText, method === 'phone' ? styles.methodTextActive : undefined]}>Phone</Text>
        </TouchableOpacity>
      </View>

      {sent ? (
        <View style={styles.successCard}>
          <Text style={styles.successTitle}>Check your inbox</Text>
          <Text style={styles.successText}>
            We sent a password reset link to {email}. Open it on this device to continue.
          </Text>
          <Btn title="Back to sign in" onPress={() => router.replace('/(auth)/login')} fullWidth size="lg" style={{ marginTop: 22 }} />
        </View>
      ) : (
        <>
          {method === 'email' ? (
            <AppInput
              label="Email address"
              leftIcon="mail-outline"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              hint="We’ll send a secure reset link to this email."
            />
          ) : (
            <PhoneInput
              value={phone}
              onChangeText={setPhone}
              hint="We’ll send a 6-digit code to this number."
            />
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <Btn title={method === 'email' ? 'Send reset link' : 'Send code'} onPress={handleSend} loading={loading} fullWidth size="lg" />
        </>
      )}
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  methodSwitcher: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  methodButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E0E8ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodActive: {
    backgroundColor: '#E8F7F4',
    borderColor: '#0E8E84',
  },
  methodText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#667883',
    fontFamily: Fonts.medium,
  },
  methodTextActive: {
    color: '#0E8E84',
  },
  errorText: {
    marginBottom: 12,
    fontSize: 13,
    lineHeight: 18,
    color: '#C54444',
    textAlign: 'center',
    fontFamily: Fonts.medium,
  },
  successCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  successTitle: {
    fontSize: 24,
    lineHeight: 30,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
  successText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
    color: '#697A85',
    fontFamily: Fonts.regular,
  },
});
