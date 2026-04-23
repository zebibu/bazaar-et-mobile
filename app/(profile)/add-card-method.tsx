import React, { useState } from 'react';
import { Switch, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { saveMockPaymentMethod } from '../../src/features/account/services/accountMockService';

export default function AddCardMethodScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [billing, setBilling] = useState('');
  const [nickname, setNickname] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!name.trim()) return setError('Cardholder name is required.');
    if (cardNumber.replace(/\s/g, '').length < 16) return setError('Enter a valid card number.');
    if (!/^\d{2}\/\d{2}$/.test(expiry)) return setError('Expiry should use MM/YY format.');
    if (!/^\d{3,4}$/.test(cvv)) return setError('Enter a valid CVV.');
    setError('');
    setLoading(true);
    await saveMockPaymentMethod();
    setLoading(false);
    router.push('/(profile)/payment-methods');
  };

  return (
    <FormScreenLayout title="Add Chapa / Card" footer={<PrimaryButton label="Save card" onPress={handleSave} loading={loading} />}>
      <SectionCard title="Card details">
        <FormHelperText text="Your payment information is encrypted and stored securely." tone="success" />
        <InputField label="Cardholder name" value={name} onChangeText={setName} placeholder="Abel Tesfaye" />
        <InputField label="Card number" value={cardNumber} onChangeText={setCardNumber} placeholder="4242 4242 4242 4721" keyboardType="number-pad" />
        <InputField label="Expiry date" value={expiry} onChangeText={setExpiry} placeholder="08/28" keyboardType="number-pad" />
        <InputField label="CVV" value={cvv} onChangeText={setCvv} placeholder="123" keyboardType="number-pad" />
        <InputField label="Billing address (optional)" value={billing} onChangeText={setBilling} placeholder="Bole, Addis Ababa" />
        <InputField label="Nickname (optional)" value={nickname} onChangeText={setNickname} placeholder="Personal Visa" />
        <Text style={{ marginTop: 12, color: '#15232D', fontSize: 15, lineHeight: 20, flexShrink: 1 }}>Set as default</Text>
        <Switch value={isDefault} onValueChange={setIsDefault} />
        {error ? <FormHelperText text={error} tone="error" /> : null}
      </SectionCard>
    </FormScreenLayout>
  );
}
