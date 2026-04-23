import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { OfferStatus } from '../types';

type Props = {
  amount: number;
  status: OfferStatus;
  isMine: boolean;
  canRespond?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
};

export function OfferCard({ amount, status, isMine, canRespond, onAccept, onReject }: Props) {
  return (
    <View style={[styles.card, isMine ? styles.mine : styles.other]}>
      <Text style={[styles.label, isMine && styles.mineText]}>Offer</Text>
      <Text style={[styles.amount, isMine && styles.mineText]}>{amount.toLocaleString()} ETB</Text>
      <Text style={[styles.status, isMine && styles.mineText]}>
        {status === 'pending' ? 'Waiting for response' : status === 'accepted' ? 'Accepted' : 'Rejected'}
      </Text>
      {canRespond ? (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.secondary} onPress={onReject}>
            <Text style={styles.secondaryText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primary} onPress={onAccept}>
            <Text style={styles.primaryText}>Accept</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    maxWidth: '82%',
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: '#46D0BF',
  },
  other: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4ECEF',
  },
  label: {
    fontSize: 12,
    color: '#718692',
    fontWeight: '700',
  },
  amount: {
    marginTop: 2,
    fontSize: 22,
    fontWeight: '800',
    color: '#15212B',
  },
  status: {
    marginTop: 6,
    fontSize: 13,
    color: '#6F8490',
  },
  mineText: {
    color: '#102229',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  secondary: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F7F8',
  },
  secondaryText: {
    color: '#15212B',
    fontWeight: '700',
  },
  primary: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2F3B',
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
