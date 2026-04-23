import React, { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';

type ImperativeMapHandle = {
  animateToRegion: () => void;
};

const MapView = forwardRef<ImperativeMapHandle, React.ComponentProps<typeof View>>(
  function MapView(props, ref) {
    useImperativeHandle(ref, () => ({
      animateToRegion: () => undefined,
    }));

    return <View {...props} />;
  },
);

export const Marker = (props: React.ComponentProps<typeof View>) => <View {...props} />;
export const PROVIDER_GOOGLE = 'google';
export default MapView;