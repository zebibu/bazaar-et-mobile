import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChatMessageItem } from '../types';

export function ChatBubble({ message, isMine }: { message: ChatMessageItem; isMine: boolean }) {
  return (
    <View style={[styles.row, isMine && styles.rowMine]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
        {!!message.senderName && !isMine ? <Text style={styles.sender}>{message.senderName}</Text> : null}
        <Text style={[styles.text, isMine && styles.textMine]}>{message.messageText}</Text>
        <Text style={[styles.time, isMine && styles.timeMine]}>
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  rowMine: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: '#46D0BF',
    borderBottomRightRadius: 6,
  },
  bubbleOther: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#E4ECEF',
  },
  sender: {
    fontSize: 11,
    fontWeight: '700',
    color: '#718692',
    marginBottom: 4,
  },
  text: {
    fontSize: 15,
    color: '#15212B',
  },
  textMine: {
    color: '#0D1C24',
  },
  time: {
    marginTop: 6,
    fontSize: 11,
    color: '#8FA0A9',
  },
  timeMine: {
    color: '#1C5B54',
    textAlign: 'right',
  },
});
