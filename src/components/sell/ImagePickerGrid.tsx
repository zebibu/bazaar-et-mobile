import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Fonts } from '../../constants/typography';

const MAX_PHOTOS = 10;

export function ImagePickerGrid({
  photos,
  onAdd,
  onRemove,
  onMoveLeft,
  onMoveRight,
}: {
  photos: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMoveLeft: (index: number) => void;
  onMoveRight: (index: number) => void;
}) {
  return (
    <View style={styles.wrap}>
      <TouchableOpacity style={styles.heroPicker} activeOpacity={0.9} onPress={onAdd}>
        {photos[0] ? (
          <Image source={{ uri: photos[0] }} style={styles.heroImage} contentFit="cover" />
        ) : (
          <View style={styles.heroEmpty}>
            <Ionicons name="images-outline" size={38} color="#21303A" />
            <Text style={styles.heroTitle}>Add photos</Text>
            <Text style={styles.heroCopy}>Camera or gallery, up to 10 images.</Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.grid}>
        {Array.from({ length: MAX_PHOTOS - 1 }).map((_, index) => {
          const photoIndex = index + 1;
          const uri = photos[photoIndex];
          return (
            <TouchableOpacity
              key={`photo-${photoIndex}`}
              activeOpacity={0.9}
              style={styles.slot}
              onPress={!uri ? onAdd : undefined}
            >
              {uri ? (
                <>
                  <Image source={{ uri }} style={styles.slotImage} contentFit="cover" />
                  <View style={styles.slotActions}>
                    <TouchableOpacity style={styles.iconButton} onPress={() => onMoveLeft(photoIndex)}>
                      <Ionicons name="arrow-back" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton} onPress={() => onMoveRight(photoIndex)}>
                      <Ionicons name="arrow-forward" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton} onPress={() => onRemove(photoIndex)}>
                      <Ionicons name="close" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.slotEmpty}>
                  <Ionicons name="add" size={24} color="#A8B6BE" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  heroPicker: {
    height: 212,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  heroTitle: {
    marginTop: 10,
    fontSize: 18,
    color: '#1B2933',
    fontFamily: Fonts.bold,
  },
  heroCopy: {
    marginTop: 6,
    fontSize: 13,
    color: '#73828C',
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  slot: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  slotImage: {
    width: '100%',
    height: '100%',
  },
  slotEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotActions: {
    position: 'absolute',
    right: 8,
    top: 8,
    gap: 6,
  },
  iconButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(28,41,51,0.72)',
  },
});
