// ─── Global Notification Toast ───────────────────────────────────────────────
// Rendered in app/_layout.tsx on top of the full app.
// Reads from AppContext.notification and auto-dismisses after 3.5s.
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useApp } from '../../context/AppContext';

const TYPE_CONFIG = {
  success: { bg: Colors.success,  icon: 'checkmark-circle' as const, textColor: Colors.white },
  error:   { bg: Colors.danger,   icon: 'close-circle'     as const, textColor: Colors.white },
  info:    { bg: Colors.info,     icon: 'information-circle' as const, textColor: Colors.white },
};

export function NotificationToast() {
  const insets = useSafeAreaInsets();
  const { notification } = useApp();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (notification) {
      Animated.parallel([
        Animated.spring(opacity,     { toValue: 1, useNativeDriver: true }),
        Animated.spring(translateY,  { toValue: 0, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity,    { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -20, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [notification]);

  if (!notification) return null;

  const cfg = TYPE_CONFIG[notification.type];

  return (
    <Animated.View
      style={[
        styles.container,
        { top: insets.top + 8, backgroundColor: cfg.bg, opacity, transform: [{ translateY }] },
      ]}
    >
      <Ionicons name={cfg.icon} size={20} color={cfg.textColor} />
      <Text style={[styles.message, { color: cfg.textColor }]} numberOfLines={2}>
        {notification.message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute', left: 16, right: 16, zIndex: 9999,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 10,
  },
  message: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 18 },
});
