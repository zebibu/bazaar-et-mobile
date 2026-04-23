import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { PhoneNumberInput } from '../../src/components/account/PhoneNumberInput';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { sendMockOtp, isValidEthiopianPhone, normalizeEthiopianPhone } from '../../src/features/account/services/accountMockService';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';

export default function PhoneVerificationScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('912345678');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const helperText = useMemo(() => "We'll send a 6-digit verification code to this number.", []);

  const handleSendCode = async () => {
    if (!isValidEthiopianPhone(phone)) {
      setError('Enter a valid Ethiopian mobile number starting with 9.');
      return;
    }

    setError('');
    setLoading(true);
    const response = await sendMockOtp(`+251${normalizeEthiopianPhone(phone)}`);
    setLoading(false);
    if (!response.success) {
      setError('We could not send the verification code right now.');
      return;
    }

    router.push({
      pathname: '/(profile)/otp-verification',
      params: {
        phone: `+251${normalizeEthiopianPhone(phone)}`,
      },
    });
  };

  return (
    <FormScreenLayout
      title="Phone Verification"
      subtitle={<Text style={{ color: '#75858F' }}>Verify your number to build trust, unlock safer chat, and secure payouts.</Text>}
      footer={<PrimaryButton label="Send code" onPress={handleSendCode} loading={loading} />}
    >
      <SectionCard title="Enter your phone number">
        <PhoneNumberInput value={phone} onChangeText={setPhone} helperText={helperText} errorText={error || undefined} />
      </SectionCard>

      <SectionCard title="SMS example">
        <FormHelperText text='Your Bazaar verification code is 482193. This code expires in 5 minutes. Do not share it with anyone.' tone="success" />
      </SectionCard>
    </FormScreenLayout>
  );
}
