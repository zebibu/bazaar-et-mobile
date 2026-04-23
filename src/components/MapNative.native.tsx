import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function MapNative({ region, setRegion, pinCoordinate, saveLocationFromCoords, useCurrentLocation, styles }: any) {
  const maps = require('react-native-maps');
  const MapView = maps.default;
  const Marker = maps.Marker;
  const PROVIDER_GOOGLE = maps.PROVIDER_GOOGLE;

  return (
    <>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        region={region}
        onPress={(event: any) => {
          const { latitude, longitude } = event.nativeEvent.coordinate;
          const next = { ...region, latitude, longitude };
          setRegion(next);
          void saveLocationFromCoords(latitude, longitude);
        }}
        showsUserLocation
        showsCompass
        loadingEnabled
      >
        <Marker
          coordinate={pinCoordinate}
          draggable
          onDragEnd={(event: any) => {
            const { latitude, longitude } = event.nativeEvent.coordinate;
            const next = { ...region, latitude, longitude };
            setRegion(next);
            void saveLocationFromCoords(latitude, longitude);
          }}
        />
      </MapView>
      <TouchableOpacity style={styles.locateButton} onPress={() => void useCurrentLocation()} activeOpacity={0.9}>
        <Ionicons name="locate" size={22} color="#0E8E84" />
      </TouchableOpacity>
    </>
  );
}