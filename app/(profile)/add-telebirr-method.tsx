import React, { useState } from 'react';
import { Switch, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { PhoneNumberInput } from '../../src/components/account/PhoneNumberInput';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { isValidEthiopianPhone, normalizeEthiopianPhone, saveMockPaymentMethod } from '../../src/features/account/services/accountMockService';

export default function AddTelebirrMethodScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [nickname, setNickname] = useState('');
  const [isDefault, setIsDefault] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!fullName.trim()) return setError('Account holder full name is required.');
    if (!isValidEthiopianPhone(phone)) return setError('Enter a valid Ethiopian phone number.');
    setError('');
    setLoading(true);
    await saveMockPaymentMethod();
    setLoading(false);
    router.push('/(profile)/payment-methods');
  };

  return (
    <FormScreenLayout title="Add Telebirr" footer={<PrimaryButton label="Save Telebirr" onPress={handleSave} loading={loading} />}>
      <SectionCard title="Telebirr account">
        <FormHelperText text="Add your Telebirr number to receive payouts or pay faster." />
        <InputField label="Account holder full name" value={fullName} onChangeText={setFullName} placeholder="Abel Tesfaye" />
        <PhoneNumberInput value={phone} onChangeText={setPhone} />
        <InputField label="Nickname (optional)" value={nickname} onChangeText={setNickname} placeholder="Main Telebirr" />
        <FormHelperText text="Your payment information is encrypted and stored securely." tone="success" />
        <Text style={{ marginTop: 12, color: '#15232D' }}>Set as default</Text>
        <Switch value={isDefault} onValueChange={setIsDefault} />
        {error ? <FormHelperText text={error} tone="error" /> : null}
      </SectionCard>
    </FormScreenLayout>
  );
}
