import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  onReport: () => void;
  onBlock: () => void;
  onArchive?: () => void;
  title?: string;
  reportLabel?: string;
  blockLabel?: string;
  archiveLabel?: string;
};

export function ReportBlockSheet({
  visible,
  onClose,
  onReport,
  onBlock,
  onArchive,
  title = 'Conversation actions',
  reportLabel = 'Report user or message',
  blockLabel = 'Block user',
  archiveLabel = 'Archive conversation',
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity style={styles.row} onPress={onReport}>
            <Text style={styles.rowText}>{reportLabel}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={onBlock}>
            <Text style={styles.rowText}>{blockLabel}</Text>
          </TouchableOpacity>
          {onArchive ? (
            <TouchableOpacity style={styles.row} onPress={onArchive}>
              <Text style={styles.rowText}>{archiveLabel}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 18, 24, 0.35)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#15212B',
    marginBottom: 10,
  },
  row: {
    height: 52,
    justifyContent: 'center',
  },
  rowText: {
    fontSize: 16,
    color: '#15212B',
  },
});
