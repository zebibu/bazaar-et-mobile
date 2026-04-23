import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import AddAddressScreen from '../add-address.tsx';

export default function EditAddressScreen() {
  useLocalSearchParams<{ id: string }>();
  return <AddAddressScreen />;
}
