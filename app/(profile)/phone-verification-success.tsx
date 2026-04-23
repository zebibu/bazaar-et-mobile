import React from 'react';
import { useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SuccessState } from '../../src/components/account/SuccessState';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';

export default function PhoneVerificationSuccessScreen() {
  const router = useRouter();

  return (
    <FormScreenLayout
      title="Phone Verified"
      footer={<PrimaryButton label="Back to Trust Center" onPress={() => router.push('/(profile)/verification')} />}
    >
      <SuccessState title="Your phone is verified" copy="Your account now shows a verified phone status for safer trading, messaging, and payouts." />
    </FormScreenLayout>
  );
}
