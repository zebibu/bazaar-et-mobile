import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, Modal, TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { GradientHeader } from '../../src/components/shared/GradientHeader';
import { StatusBadge } from '../../src/components/shared/Badge';
import { EmptyState } from '../../src/components/shared/EmptyState';
import { Btn } from '../../src/components/shared/AppButton';
import { disputesApi, ordersApi, type DisputeItem, type Order } from '../../src/services/api';
import { useApp } from '../../src/context/AppContext';
import { useLang } from '../../src/context/LanguageContext';

const REASONS = [
  'Item not received',
  'Item not as described',
  'Damaged item',
  'Wrong item sent',
  'Seller unresponsive',
  'Counterfeit item',
  'Other',
];

export default function DisputesScreen() {
  const router  = useRouter();
  const { showNotification } = useApp();
  const { t }   = useLang();
  const [disputes,    setDisputes]    = useState<DisputeItem[]>([]);
  const [orders,      setOrders]      = useState<Order[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const [showModal,   setShowModal]   = useState(false);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [reason,      setReason]      = useState('');
  const [description, setDescription] = useState('');
  const [submitting,  setSubmitting]  = useState(false);

  const load = useCallback(async () => {
    const [dr, or] = await Promise.all([
      disputesApi.list({ limit: '50' }),
      ordersApi.list({ role: 'buyer', limit: '50' }),
    ]);
    if (dr.success && Array.isArray(dr.data)) setDisputes(dr.data);
    if (or.success && Array.isArray(or.data)) {
      // Only orders that can be disputed (DELIVERED or SHIPPED)
      setOrders((or.data as Order[]).filter(o => ['DELIVERED', 'SHIPPED', 'PAID'].includes(o.status)));
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const handleSubmit = async () => {
    if (!selectedOrder || !reason || !description.trim()) {
      Alert.alert('Missing fields', 'Please select an order, a reason, and describe the issue.');
      return;
    }
    setSubmitting(true);
    const res = await disputesApi.create({ orderId: selectedOrder, reason, description });
    setSubmitting(false);
    if (res.success) {
      showNotification('Dispute submitted. Our team will review within 48 hours.', 'success');
      setShowModal(false);
      setSelectedOrder(''); setReason(''); setDescription('');
      await load();
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not open dispute.', 'error');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <GradientHeader
        title={t.myDisputes}
        showBack
        rightElement={
          <TouchableOpacity style={styles.openBtn} onPress={() => setShowModal(true)}>
            <Ionicons name="add" size={18} color={Colors.white} />
            <Text style={styles.openBtnTxt}>New</Text>
          </TouchableOpacity>
        }
      />

      {/* Info banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="shield-checkmark-outline" size={16} color={Colors.primary} />
        <Text style={styles.infoTxt}>
          Disputes are resolved within 48 hours by our team. You are protected on all orders.
        </Text>
      </View>

      <FlatList
        data={disputes}
        keyExtractor={d => d.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} tintColor={Colors.primary} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="warning-outline"
              title={t.noDisputes}
              description={t.noDisputesDesc}
              actionLabel="Open a Dispute"
              onAction={() => setShowModal(true)}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.disputeId}>#{item.id.slice(-8).toUpperCase()}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.reason}>{item.reason}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
            <View style={styles.cardFooter}>
              <Ionicons name="calendar-outline" size={12} color={Colors.gray400} />
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString('en-ET')}</Text>
              {item.resolutionNotes && (
                <View style={styles.resolvedChip}>
                  <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
                  <Text style={styles.resolvedTxt}>Resolved</Text>
                </View>
              )}
            </View>
            {item.resolutionNotes && (
              <View style={styles.resolutionBox}>
                <Text style={styles.resolutionLabel}>Resolution:</Text>
                <Text style={styles.resolutionTxt}>{item.resolutionNotes}</Text>
              </View>
            )}
          </View>
        )}
      />

      {/* Open Dispute Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.backdrop} onPress={() => setShowModal(false)} />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Open a Dispute</Text>
            <Text style={styles.sheetSub}>Select the order and describe the issue clearly.</Text>

            {/* Order picker */}
            <Text style={styles.fieldLabel}>Select Order</Text>
            <FlatList
              data={orders}
              horizontal showsHorizontalScrollIndicator={false}
              keyExtractor={o => o.id}
              contentContainerStyle={{ gap: 8, marginBottom: 16 }}
              renderItem={({ item: o }) => (
                <TouchableOpacity
                  style={[styles.orderChip, selectedOrder === o.id && styles.orderChipActive]}
                  onPress={() => setSelectedOrder(o.id)}
                >
                  <Text style={[styles.orderChipTxt, selectedOrder === o.id && styles.orderChipTxtActive]}>
                    #{o.id.slice(-6).toUpperCase()}
                  </Text>
                  <StatusBadge status={o.status} small />
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.noOrdersTxt}>No eligible orders found.</Text>}
            />

            {/* Reason picker */}
            <Text style={styles.fieldLabel}>Reason</Text>
            <View style={styles.reasonsWrap}>
              {REASONS.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.reasonChip, reason === r && styles.reasonChipActive]}
                  onPress={() => setReason(r)}
                >
                  <Text style={[styles.reasonTxt, reason === r && styles.reasonTxtActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Description */}
            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={styles.textarea}
              placeholder="Describe the issue in detail. Include any relevant information..."
              placeholderTextColor={Colors.gray400}
              value={description}
              onChangeText={setDescription}
              multiline numberOfLines={4}
              textAlignVertical="top"
            />

            <Btn
              title="Submit Dispute"
              onPress={handleSubmit}
              loading={submitting}
              fullWidth size="lg"
              style={{ marginTop: 16 }}
            />
            <Btn
              title="Cancel"
              onPress={() => setShowModal(false)}
              variant="ghost" fullWidth size="md"
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  openBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  openBtnTxt: { fontSize: 12, fontWeight: '700', color: Colors.white },
  infoBanner: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: Colors.primaryFaint, margin: 16, marginBottom: 4, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.primaryBorder },
  infoTxt: { flex: 1, fontSize: 12, color: Colors.primary, lineHeight: 17 },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  cardTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  disputeId: { fontSize: 12, fontWeight: '700', color: Colors.gray500, fontFamily: 'monospace' },
  reason: { fontSize: 14, fontWeight: '700', color: Colors.gray900, marginBottom: 4 },
  desc:   { fontSize: 13, color: Colors.gray500, lineHeight: 18, marginBottom: 8 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  date: { fontSize: 12, color: Colors.gray400 },
  resolvedChip: { flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 'auto' },
  resolvedTxt:  { fontSize: 11, color: Colors.success, fontWeight: '600' },
  resolutionBox: { backgroundColor: Colors.successLight, borderRadius: 10, padding: 10, marginTop: 10 },
  resolutionLabel: { fontSize: 11, fontWeight: '700', color: Colors.success, marginBottom: 3 },
  resolutionTxt:   { fontSize: 12, color: Colors.gray700, lineHeight: 17 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 36, maxHeight: '90%' },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.gray200, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: Colors.gray900, marginBottom: 4 },
  sheetSub:   { fontSize: 13, color: Colors.gray400, marginBottom: 20 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.gray700, marginBottom: 8 },
  orderChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.gray200, backgroundColor: Colors.white, gap: 4, alignItems: 'center' },
  orderChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryFaint },
  orderChipTxt: { fontSize: 12, fontWeight: '600', color: Colors.gray600 },
  orderChipTxtActive: { color: Colors.primary },
  noOrdersTxt: { fontSize: 13, color: Colors.gray400, paddingVertical: 8 },
  reasonsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  reasonChip:  { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.gray200, backgroundColor: Colors.white },
  reasonChipActive: { borderColor: Colors.danger, backgroundColor: Colors.dangerLight },
  reasonTxt:    { fontSize: 12, color: Colors.gray600, fontWeight: '500' },
  reasonTxtActive: { color: Colors.danger, fontWeight: '700' },
  textarea: { borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: 12, padding: 12, fontSize: 14, color: Colors.gray800, height: 100, backgroundColor: Colors.gray50 },
});
