import React, { forwardRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ViewStyle, TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Fonts } from '../../constants/typography';

interface Props extends TextInputProps {
  label?:       string;
  error?:       string;
  hint?:        string;
  leftIcon?:    keyof typeof Ionicons.glyphMap;
  rightIcon?:   keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  containerStyle?: ViewStyle;
  isPassword?:  boolean;
}

export const AppInput = forwardRef<TextInput, Props>(function AppInput({
  label, error, hint, leftIcon, rightIcon, onRightPress,
  containerStyle, isPassword, style, ...rest
}: Props, ref) {
  const [showPw, setShowPw] = useState(false);

  return (
    <View style={[{ marginBottom: 16 }, containerStyle]}>
      {label && (
        <Text style={styles.label}>{label}</Text>
      )}
      <View style={[styles.inputWrapper, error ? styles.inputError : styles.inputNormal]}>
        {leftIcon && (
          <Ionicons name={leftIcon} size={18} color={Colors.gray400} style={styles.leftIcon} />
        )}
        <TextInput
          ref={ref}
          style={[styles.input, leftIcon ? { paddingLeft: 0 } : undefined, style]}
          placeholderTextColor={Colors.gray400}
          secureTextEntry={isPassword ? !showPw : false}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
        />
        {isPassword ? (
          <TouchableOpacity onPress={() => setShowPw(v => !v)} style={styles.rightIcon}>
            <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={Colors.gray400} />
          </TouchableOpacity>
        ) : rightIcon ? (
          <TouchableOpacity onPress={onRightPress} style={styles.rightIcon}>
            <Ionicons name={rightIcon} size={18} color={Colors.gray400} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    lineHeight: 18,
    color: '#465761',
    fontFamily: Fonts.medium,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderRadius: 18,
    backgroundColor: '#F8FBFC', paddingHorizontal: 16,
    minHeight: 56,
  },
  inputNormal: { borderColor: '#E3EBEF' },
  inputError:  { borderColor: Colors.danger },
  leftIcon:  { marginRight: 10 },
  rightIcon: { marginLeft: 10 },
  input: {
    flex: 1, fontSize: 15, color: Colors.gray900,
    fontFamily: Fonts.medium,
    paddingVertical: 0,
  },
  error: { fontSize: 12, lineHeight: 16, color: Colors.danger, marginTop: 6, marginLeft: 2, fontFamily: Fonts.medium },
  hint:  { fontSize: 12, lineHeight: 17, color: Colors.gray500, marginTop: 6, marginLeft: 2, fontFamily: Fonts.regular },
});
