import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import type { SupportTicket } from '../../features/account/types';

export function SupportTicketCard({ ticket, onPress }: { ticket: SupportTicket; onPress?: () => void }) {
  return (
    <TouchableOpacity activeOpacity={0.92} style={styles.card} onPress={onPress}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Ionicons name="chatbox-ellipses-outline" size={20} color="#15232D" />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.subject}>{ticket.subject}</Text>
          <Text style={styles.meta}>{ticket.category} · {ticket.createdAt}</Text>
        </View>
      </View>
      <Text style={styles.status}>{ticket.status}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F6F8',
  },
  textWrap: {
    flex: 1,
  },
  subject: {
    fontSize: 15,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#76858F',
    fontFamily: Fonts.regular,
  },
  status: {
    fontSize: 12,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
    textTransform: 'capitalize',
  },
});
