import React, { useState } from 'react';
import { Switch, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { saveMockPaymentMethod } from '../../src/features/account/services/accountMockService';

export default function AddBankAccountMethodScreen() {
  const router = useRouter();
  const [holder, setHolder] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [branch, setBranch] = useState('');
  const [nickname, setNickname] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!holder.trim() || !bankName.trim() || !accountNumber.trim()) {
      return setError('Account holder, bank name, and account number are required.');
    }
    setError('');
    setLoading(true);
    await saveMockPaymentMethod();
    setLoading(false);
    router.push('/(profile)/payment-methods');
  };

  return (
    <FormScreenLayout title="Add Bank Account" footer={<PrimaryButton label="Save bank account" onPress={handleSave} loading={loading} />}>
      <SectionCard title="Bank account details">
        <FormHelperText text="Add a bank account for seller payouts and settlement transfers." />
        <InputField label="Account holder name" value={holder} onChangeText={setHolder} placeholder="Abel Tesfaye" />
        <InputField label="Bank name" value={bankName} onChangeText={setBankName} placeholder="Commercial Bank of Ethiopia" />
        <InputField label="Account number" value={accountNumber} onChangeText={setAccountNumber} placeholder="1000 1234 9087" keyboardType="number-pad" />
        <InputField label="Branch (optional)" value={branch} onChangeText={setBranch} placeholder="Bole branch" />
        <InputField label="Nickname (optional)" value={nickname} onChangeText={setNickname} placeholder="Main payout bank" />
        <FormHelperText text="Your payment information is encrypted and stored securely." tone="success" />
        <Text style={{ marginTop: 12, color: '#15232D' }}>Set as default</Text>
        <Switch value={isDefault} onValueChange={setIsDefault} />
        {error ? <FormHelperText text={error} tone="error" /> : null}
      </SectionCard>
    </FormScreenLayout>
  );
}
