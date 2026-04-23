import React from 'react';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { FAQItem } from '../../src/components/account/FAQItem';
import { faqEntries } from '../../src/features/account/mockAccountData';

export default function FAQScreen() {
  return (
    <AccountScreen title="FAQ" subtitle="Short answers for the most common marketplace questions.">
      {faqEntries.map((item) => <FAQItem key={item.id} item={item} />)}
    </AccountScreen>
  );
}
