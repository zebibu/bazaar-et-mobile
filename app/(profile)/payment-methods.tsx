import React from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { PaymentMethodCard } from '../../src/components/account/PaymentMethodCard';
import { paymentMethods } from '../../src/features/account/mockAccountData';

export default function PaymentMethodsScreen() {
  const router = useRouter();

  const routeForMethod = (type: string) => {
    if (type === 'Telebirr') return '/(profile)/edit-telebirr-method';
    if (type === 'CBE Birr') return '/(profile)/edit-cbebirr-method';
    if (type === 'Card') return '/(profile)/edit-card-method';
    return '/(profile)/edit-bank-account-method';
  };

  return (
    <AccountScreen
      title="Payment Methods"
      subtitle="Securely saved methods for checkout, refunds, and seller payouts."
      rightLabel="Add"
      onRightPress={() => router.push('/(profile)/add-payment-method')}
    >
      {paymentMethods.map((method) => (
        <PaymentMethodCard key={method.id} method={method} onPress={() => router.push(routeForMethod(method.type) as any)} />
      ))}
      <PaymentMethodCard
        method={{ id: 'mock-remove', type: 'Telebirr', label: 'Remove a method', subtitle: 'Long press placeholder for delete action' }}
        onPress={() => Alert.alert('Remove method', 'Destructive remove confirmation can appear here.')}
      />
    </AccountScreen>
  );
}
