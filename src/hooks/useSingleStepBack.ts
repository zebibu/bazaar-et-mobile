import { BackHandler, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import React from 'react';

export function useSingleStepBack(onBack: () => void, enabled = true) {
  useFocusEffect(
    React.useCallback(() => {
      if (!enabled || Platform.OS !== 'android') return undefined;

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        onBack();
        return true;
      });

      return () => {
        subscription.remove();
      };
    }, [enabled, onBack]),
  );
}
