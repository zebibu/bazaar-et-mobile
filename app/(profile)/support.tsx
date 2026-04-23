import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { SectionCard } from '../../src/components/account/SectionCard';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { AccountEmptyState } from '../../src/components/account/AccountEmptyState';

export default function SupportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <SubpageHeader
        title="Support"
        subtitle="Get help with chats, disputes, safety, and transaction issues."
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 18 }]}
      >
        <SectionCard title="Quick routes">
          <MenuItemRow icon="help-circle-outline" label="Help articles & tickets" subtitle="Browse FAQs and see your existing support history" onPress={() => router.push('/(profile)/help')} />
          <MenuItemRow icon="mail-outline" label="Messages" subtitle="Open product chats, offers, and negotiations" onPress={() => router.push('/(profile)/orders/index')} />
          <MenuItemRow icon="alert-circle-outline" label="Disputes" subtitle="Review the issues connected to your orders" onPress={() => router.push('/(profile)/disputes')} />
          <MenuItemRow icon="document-text-outline" label="FAQ" subtitle="Browse common marketplace questions and support guides" onPress={() => router.push('/(profile)/faq')} />
          <MenuItemRow icon="chatbox-ellipses-outline" label="Contact Support" subtitle="Open a structured request for orders, payments, or trust issues" onPress={() => router.push('/(profile)/contact-support')} />
          <MenuItemRow icon="warning-outline" label="Report a Problem" subtitle="File a marketplace issue against a listing, order, or account" onPress={() => router.push('/(profile)/report-problem')} />
        </SectionCard>

        <SectionCard title="Safety">
          <MenuItemRow icon="shield-checkmark-outline" label="Report a suspicious user" subtitle="Flag fraud, harassment, or unsafe trading behavior" />
          <MenuItemRow icon="call-outline" label="Meet-up safety" subtitle="Best practices for in-person exchange in Addis and other cities" />
        </SectionCard>

        <AccountEmptyState
          icon="headset-outline"
          title="Human support, when you need it"
          copy="Use the routes above first. If the issue is urgent, support can step in with chat, payment, or dispute guidance."
          actionLabel="Contact Support"
          onPress={() => router.push('/(profile)/contact-support')}
          compact
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F8FA' },
  content: {
    paddingHorizontal: 18,
    gap: 14,
  },
});
