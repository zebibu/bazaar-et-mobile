import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { useApp } from '../../src/context/AppContext';
import { activityApi } from '../../src/services/api';
import type { ActivityEntry } from '../../src/features/account/types';
import { formatDate } from '../../src/features/account/liveMappers';
import { Fonts } from '../../src/constants/typography';

export default function ActivityScreen() {
  const router = useRouter();
  const { user, showNotification } = useApp();
  const [items, setItems] = useState<ActivityEntry[]>([]);

  const loadActivity = useCallback(async () => {
    if (!user) return;
    const res = await activityApi.list(user.id);
    if (res.success && Array.isArray(res.data)) {
      setItems(res.data);
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load your activity feed.', 'error');
    }
  }, [showNotification, user]);

  useFocusEffect(
    useCallback(() => {
      void loadActivity();
    }, [loadActivity]),
  );

  return (
    <AccountScreen title="Activity" subtitle="Recent marketplace events from your listings, orders, and account actions.">
      {items.length === 0 ? (
        <SectionCard title="No activity yet">
          <Text style={styles.copy}>Post a listing or complete a purchase and the latest marketplace activity will appear here.</Text>
        </SectionCard>
      ) : null}

      {items.map((item) => {
        const destination = item.relatedOrderId
          ? `/(profile)/orders/${item.relatedOrderId}`
          : item.relatedProductId
            ? `/(profile)/listings/${item.relatedProductId}`
            : null;
        return (
          <SectionCard key={item.id} title={item.title}>
            <Text style={styles.copy}>{item.subtitle}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.timeLabel}>{formatDate(item.createdAt)}</Text>
              {destination ? (
                <Text style={styles.linkLabel} onPress={() => router.push(destination as any)}>
                  Open
                </Text>
              ) : null}
            </View>
          </SectionCard>
        );
      })}
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  copy: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6F7F89',
    fontFamily: Fonts.regular,
  },
  metaRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: '#8A9AA4',
    fontFamily: Fonts.medium,
  },
  linkLabel: {
    fontSize: 13,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
});
