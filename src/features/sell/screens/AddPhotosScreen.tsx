import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ImagePickerGrid } from '../../../components/sell/ImagePickerGrid';
import { ErrorText } from '../../../components/sell/ErrorText';
import { Fonts } from '../../../constants/typography';

export function AddPhotosScreen({
  photos,
  onAdd,
  onRemove,
  onMoveLeft,
  onMoveRight,
  error,
}: {
  photos: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMoveLeft: (index: number) => void;
  onMoveRight: (index: number) => void;
  error?: string;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Add photos</Text>
      <Text style={styles.copy}>The first image becomes the cover. Reorder your photos to show the best angle first.</Text>
      <ImagePickerGrid
        photos={photos}
        onAdd={onAdd}
        onRemove={onRemove}
        onMoveLeft={onMoveLeft}
        onMoveRight={onMoveRight}
      />
      <ErrorText text={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  title: {
    fontSize: 22,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  copy: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6E7F89',
    fontFamily: Fonts.regular,
  },
});
