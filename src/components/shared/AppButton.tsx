import React from 'react';
import {
  TouchableOpacity, Text, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold';
type Size    = 'sm' | 'md' | 'lg';

interface Props {
  title:       string;
  onPress:     () => void;
  variant?:    Variant;
  size?:       Size;
  loading?:    boolean;
  disabled?:   boolean;
  fullWidth?:  boolean;
  style?:      ViewStyle;
  textStyle?:  TextStyle;
  leftIcon?:   React.ReactNode;
  rightIcon?:  React.ReactNode;
}

const SIZE = {
  sm: { paddingVertical: 8,  paddingHorizontal: 16, fontSize: 13, borderRadius: 10 },
  md: { paddingVertical: 13, paddingHorizontal: 24, fontSize: 15, borderRadius: 14 },
  lg: { paddingVertical: 16, paddingHorizontal: 32, fontSize: 16, borderRadius: 16 },
};

export function AppButton({
  title, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, fullWidth = false,
  style, textStyle, leftIcon, rightIcon,
}: Props) {
  const s = SIZE[size];
  const isDisabled = disabled || loading;

  const containerStyle: ViewStyle = {
    borderRadius: s.borderRadius,
    overflow: 'hidden',
    width: fullWidth ? '100%' : undefined,
    opacity: isDisabled ? 0.6 : 1,
    ...(style as object),
  };

  const inner: ViewStyle = {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: s.paddingVertical, paddingHorizontal: s.paddingHorizontal,
  };

  const txtStyle: TextStyle = {
    fontSize: s.fontSize, fontWeight: '600', letterSpacing: 0.3,
    ...(textStyle as object),
  };

  const content = (
    <>
      {loading
        ? <ActivityIndicator size="small" color={variant === 'outline' ? Colors.primary : Colors.white} />
        : <>
            {leftIcon}
            <Text style={[txtStyle, { color: getTextColor(variant) }]}>{title}</Text>
            {rightIcon}
          </>}
    </>
  );

  if (variant === 'primary') {
    return (
      <TouchableOpacity style={containerStyle} onPress={onPress} disabled={isDisabled} activeOpacity={0.85}>
        <LinearGradient colors={['#055C1F', '#078930']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={inner}>
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'gold') {
    return (
      <TouchableOpacity style={containerStyle} onPress={onPress} disabled={isDisabled} activeOpacity={0.85}>
        <LinearGradient colors={['#FCDD09', '#D4B800']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={inner}>
          {loading
            ? <ActivityIndicator size="small" color={Colors.primaryDark} />
            : <>
                {leftIcon}
                <Text style={[txtStyle, { color: Colors.primaryDark }]}>{title}</Text>
                {rightIcon}
              </>}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const bgColors: Record<Variant, string> = {
    primary:   Colors.primary,
    secondary: Colors.gray100,
    outline:   'transparent',
    ghost:     'transparent',
    danger:    Colors.danger,
    gold:      Colors.gold,
  };

  return (
    <TouchableOpacity
      style={[
        containerStyle,
        {
          backgroundColor:  bgColors[variant],
          borderWidth:      variant === 'outline' ? 1.5 : 0,
          borderColor:      variant === 'outline' ? Colors.primary : 'transparent',
        },
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      <React.Fragment>
        <React.Fragment>
          <TouchableOpacity style={inner} onPress={() => {}} disabled activeOpacity={1}>
            {content}
          </TouchableOpacity>
        </React.Fragment>
      </React.Fragment>
    </TouchableOpacity>
  );
}

// Simpler inner-touchable version
export function Btn({
  title, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, fullWidth = false,
  style, textStyle, leftIcon, rightIcon,
}: Props) {
  const s = SIZE[size];
  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress} disabled={isDisabled} activeOpacity={0.85}
        style={[{ borderRadius: s.borderRadius, overflow: 'hidden', opacity: isDisabled ? 0.6 : 1, width: fullWidth ? '100%' : undefined }, style]}
      >
        <LinearGradient
          colors={['#055C1F', '#078930']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: s.paddingVertical, paddingHorizontal: s.paddingHorizontal }}
        >
          {loading ? <ActivityIndicator color={Colors.white} size="small" /> : (
            <>
              {leftIcon}
              <Text style={[{ fontSize: s.fontSize, fontWeight: '600', color: Colors.white }, textStyle]}>{title}</Text>
              {rightIcon}
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'gold') {
    return (
      <TouchableOpacity
        onPress={onPress} disabled={isDisabled} activeOpacity={0.85}
        style={[{ borderRadius: s.borderRadius, overflow: 'hidden', opacity: isDisabled ? 0.6 : 1, width: fullWidth ? '100%' : undefined }, style]}
      >
        <LinearGradient
          colors={['#FCDD09', '#D4B800']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: s.paddingVertical, paddingHorizontal: s.paddingHorizontal }}
        >
          {loading ? <ActivityIndicator color={Colors.primaryDark} size="small" /> : (
            <>
              {leftIcon}
              <Text style={[{ fontSize: s.fontSize, fontWeight: '700', color: Colors.primaryDark }, textStyle]}>{title}</Text>
              {rightIcon}
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const bg: Record<Variant, string> = {
    primary:   Colors.primary,
    secondary: Colors.gray100,
    outline:   'transparent',
    ghost:     'transparent',
    danger:    Colors.danger,
    gold:      Colors.gold,
  };

  return (
    <TouchableOpacity
      onPress={onPress} disabled={isDisabled} activeOpacity={0.8}
      style={[
        {
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
          paddingVertical: s.paddingVertical, paddingHorizontal: s.paddingHorizontal,
          borderRadius: s.borderRadius, backgroundColor: bg[variant],
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: variant === 'outline' ? Colors.primary : 'transparent',
          opacity: isDisabled ? 0.6 : 1,
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={getTextColor(variant)} /> : (
        <>
          {leftIcon}
          <Text style={[{ fontSize: s.fontSize, fontWeight: '600', color: getTextColor(variant) }, textStyle]}>{title}</Text>
          {rightIcon}
        </>
      )}
    </TouchableOpacity>
  );
}

function getTextColor(variant: Variant): string {
  switch (variant) {
    case 'primary': return Colors.white;
    case 'gold':    return Colors.primaryDark;
    case 'danger':  return Colors.white;
    case 'outline': return Colors.primary;
    case 'ghost':   return Colors.primary;
    case 'secondary': return Colors.gray800;
    default: return Colors.white;
  }
}
