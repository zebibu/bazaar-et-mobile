import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AuthScaffold } from '../../src/components/auth/AuthScaffold';
import { OtpCodeInput } from '../../src/components/auth/OtpCodeInput';
import { Btn } from '../../src/components/shared/AppButton';
import { useApp } from '../../src/context/AppContext';
import { Fonts } from '../../src/constants/typography';
import { maskPhone, normalizeEthiopianPhone } from '../../src/features/auth/validation';

export default function OtpVerificationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string; email?: string; flow?: 'signin' | 'recovery' }>();
  const { sendPhoneOtp, verifyOtp } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45);

  const flow = params.flow ?? 'signin';
  const phone = params.phone ? normalizeEthiopianPhone(String(params.phone)) : undefined;
  const maskedTarget = phone ? maskPhone(phone) : params.email ?? '';

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const helperText = useMemo(() => {
    if (flow === 'recovery') {
      return 'Enter the code to continue and set a new password.';
    }
    return 'We sent a 6-digit code to your phone number.';
  }, [flow]);

  const handleVerify = async () => {
    if (code.length !== 6) {
      setError('Enter the full 6-digit code.');
      return;
    }

    if (!phone) {
      setError('Phone number missing for verification.');
      return;
    }

    setLoading(true);
    setError('');
    const result = await verifyOtp({ phone, token: code, type: 'sms' });
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }

    if (flow === 'recovery') {
      router.replace('/(auth)/reset-password');
      return;
    }

    router.replace('/(profile)/home');
  };

  const handleResend = async () => {
    if (!phone || secondsLeft > 0) return;
    setLoading(true);
    setError('');
    const result = await sendPhoneOtp(phone, false);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setSecondsLeft(45);
  };

  return (
    <AuthScaffold
      showBack
      title="Verify your code"
      subtitle={`Sent to ${maskedTarget}`}
      footer={(
        <TouchableOpacity onPress={() => router.back()} style={styles.footerLinkWrap}>
          <Text style={styles.footerLink}>Edit phone number</Text>
        </TouchableOpacity>
      )}
    >
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>6-digit verification</Text>
        <Text style={styles.infoText}>{helperText}</Text>
        <Text style={styles.smsPreview}>
          Your Bazaar verification code is 482193. This code expires in 5 minutes. Do not share it with anyone.
        </Text>
      </View>

      <OtpCodeInput value={code} onChange={setCode} error={!!error} />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.resendRow}>
        <Text style={styles.resendLabel}>
          {secondsLeft > 0 ? `Resend code in 00:${String(secondsLeft).padStart(2, '0')}` : 'Didn’t receive the code?'}
        </Text>
        <TouchableOpacity onPress={handleResend} disabled={secondsLeft > 0 || loading}>
          <Text style={[styles.resendAction, secondsLeft > 0 ? styles.resendDisabled : undefined]}>Resend</Text>
        </TouchableOpacity>
      </View>

      <Btn title={flow === 'recovery' ? 'Continue' : 'Verify phone'} onPress={handleVerify} loading={loading} fullWidth size="lg" style={{ marginTop: 12 }} />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 18,
  },
  infoTitle: {
    fontSize: 18,
    lineHeight: 22,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
  infoText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
    color: '#697A85',
    fontFamily: Fonts.regular,
  },
  smsPreview: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  errorText: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    color: '#C54444',
    textAlign: 'center',
    fontFamily: Fonts.medium,
  },
  resendRow: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  resendLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#7B8A95',
    fontFamily: Fonts.regular,
  },
  resendAction: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  resendDisabled: {
    color: '#B2C0C8',
  },
  footerLinkWrap: {
    alignItems: 'center',
  },
  footerLink: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
});
