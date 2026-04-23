import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function StepHeader({
  step,
  total,
  title,
  onBack,
  onExit,
}: {
  step: number;
  total: number;
  title: string;
  onBack: () => void;
  onExit: () => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={onBack} style={styles.iconButton} activeOpacity={0.88}>
          <Ionicons name="close" size={26} color="#1D2B34" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <TouchableOpacity onPress={onExit} activeOpacity={0.88} style={styles.exitButton}>
          <Text style={styles.help}>Exit</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.progressRow}>
        {Array.from({ length: total }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressSegment,
              index < step ? styles.progressSegmentActive : undefined,
            ]}
          />
        ))}
      </View>
      <View style={styles.stepMetaRow}>
        <Text style={styles.stepText}>Step {step} of {total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    minHeight: 58,
    gap: 10,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  title: {
    flex: 1,
    fontSize: 17,
    lineHeight: 22,
    color: '#1D2B34',
    fontFamily: Fonts.bold,
    textAlign: 'center',
    paddingTop: 6,
  },
  exitButton: {
    minWidth: 44,
    alignItems: 'flex-end',
    paddingTop: 8,
  },
  help: {
    fontSize: 15,
    color: '#0E9F93',
    fontFamily: Fonts.bold,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
  },
  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#D7E2E7',
  },
  progressSegmentActive: {
    backgroundColor: '#20303A',
  },
  stepMetaRow: {
    marginTop: 10,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  stepText: {
    fontSize: 13,
    color: '#6F838E',
    fontFamily: Fonts.medium,
    backgroundColor: '#EEF4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
});
