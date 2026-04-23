import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function TrackingTimeline({
  steps,
  activeIndex,
}: {
  steps: Array<{ title: string; subtitle: string }>;
  activeIndex: number;
}) {
  return (
    <View style={styles.wrap}>
      {steps.map((step, index) => {
        const active = index <= activeIndex;
        return (
          <View key={`${step.title}-${index}`} style={styles.row}>
            <View style={styles.markerColumn}>
              <View style={[styles.dot, active && styles.dotActive]} />
              {index < steps.length - 1 ? <View style={[styles.line, active && styles.lineActive]} /> : null}
            </View>
            <View style={styles.textWrap}>
              <Text style={[styles.title, active && styles.titleActive]}>{step.title}</Text>
              <Text style={styles.subtitle}>{step.subtitle}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  markerColumn: {
    width: 18,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D4E1E5',
    marginTop: 4,
  },
  dotActive: {
    backgroundColor: '#0E8E84',
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: '#D4E1E5',
    marginTop: 4,
    marginBottom: -4,
  },
  lineActive: {
    backgroundColor: '#0E8E84',
  },
  textWrap: {
    flex: 1,
    paddingBottom: 18,
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    color: '#6F7F89',
    fontFamily: Fonts.medium,
  },
  titleActive: {
    color: '#15232D',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#7F8E98',
    fontFamily: Fonts.regular,
  },
});
