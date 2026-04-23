import React from 'react';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { supportTickets } from '../../src/features/account/mockAccountData';
import { SupportTicketCard } from '../../src/components/account/SupportTicketCard';

export default function HelpSupportScreen() {
  const router = useRouter();

  return (
    <AccountScreen title="Help & Tickets" subtitle="Use this as your support history and self-serve help layer inside Bazaar.">
      <MenuItemRow icon="document-text-outline" label="FAQ" subtitle="Common marketplace questions and quick answers" onPress={() => router.push('/(profile)/faq')} />
      <MenuItemRow icon="help-circle-outline" label="Support Hub" subtitle="Go back to the full support center with disputes and reporting routes" onPress={() => router.push('/(profile)/support')} />
      <MenuItemRow icon="mail-outline" label="Contact Support" subtitle="Open a support request for listings, orders, or payments" onPress={() => router.push('/(profile)/contact-support')} />
      <MenuItemRow icon="warning-outline" label="Report a Problem" subtitle="File a structured issue against an order, listing, or account" onPress={() => router.push('/(profile)/report-problem')} />
      {supportTickets.map((ticket) => (
        <SupportTicketCard key={ticket.id} ticket={ticket} onPress={() => router.push(`/(profile)/ticket/${ticket.id}` as any)} />
      ))}
    </AccountScreen>
  );
}
