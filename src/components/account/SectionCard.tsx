import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function SectionCard({
  title,
  children,
  padded = true,
}: {
  title: string;
  children: React.ReactNode;
  padded?: boolean;
}) {
  const items = React.Children.toArray(children);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.card}>
        {items.map((child, index) => (
          <View
            key={index}
            style={[
              styles.itemWrap,
              index > 0 ? styles.divider : undefined,
              padded ? styles.content : undefined,
            ]}
          >
            {child}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 22,
  },
  title: {
    marginBottom: 12,
    marginLeft: 2,
    fontSize: 18,
    lineHeight: 23,
    color: '#17242E',
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
  card: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    shadowColor: '#102A43',
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  itemWrap: {
    width: '100%',
    minWidth: 0,
    alignSelf: 'stretch',
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: '#EEF2F5',
  },
  content: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    minWidth: 0,
  },
});
