import React, { useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { OTPInput } from '../../src/components/account/OTPInput';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { maskEthiopianPhone, sendMockOtp, verifyMockOtp } from '../../src/features/account/services/accountMockService';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { Fonts } from '../../src/constants/typography';

export default function OTPVerificationScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'error' | 'success' | 'muted'>('muted');

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const masked = useMemo(() => maskEthiopianPhone(phone ?? ''), [phone]);

  const handleVerify = async () => {
    setLoading(true);
    const result = await verifyMockOtp(code);
    setLoading(false);

    if (!result.success) {
      if (result.reason === 'expired') {
        setMessageTone('error');
        setMessage('This code has expired. Request a new verification code.');
      } else {
        setMessageTone('error');
        setMessage('The verification code is invalid. Check the SMS and try again.');
      }
      return;
    }

    router.push('/(profile)/phone-verification-success');
  };

  const handleResend = async () => {
    setLoading(true);
    await sendMockOtp(phone ?? '');
    setLoading(false);
    setSecondsLeft(45);
    setMessageTone('success');
    setMessage('A new verification code has been sent successfully.');
  };

  return (
    <FormScreenLayout
      title="Verify Phone"
      subtitle={<Text style={{ color: '#75858F' }}>We sent a 6-digit code to {masked}.</Text>}
      footer={<PrimaryButton label="Verify phone" onPress={handleVerify} loading={loading} disabled={code.length !== 6} />}
      rightLabel="Edit"
      onRightPress={() => router.back()}
    >
      <SectionCard title="Enter code">
        <OTPInput value={code} onChange={setCode} />
        {message ? <FormHelperText text={message} tone={messageTone} /> : null}
      </SectionCard>

      <SectionCard title="Resend">
        <View style={styles.row}>
          <Text style={styles.countdown}>{secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : 'You can request a new code now'}</Text>
          <TouchableOpacity activeOpacity={0.92} disabled={secondsLeft > 0 || loading} onPress={handleResend}>
            <Text style={[styles.link, (secondsLeft > 0 || loading) && styles.linkDisabled]}>Resend code</Text>
          </TouchableOpacity>
        </View>
      </SectionCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  countdown: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#75858F',
    fontFamily: Fonts.regular,
  },
  link: {
    fontSize: 14,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  linkDisabled: {
    color: '#A8B8C1',
  },
});
