import React from 'react';
import { Text, View } from 'react-native';

export function MapNative() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
      <Text style={{ color: '#888', fontSize: 16, textAlign: 'center' }}>
        Map view is not supported on web.
      </Text>
    </View>
  );
}