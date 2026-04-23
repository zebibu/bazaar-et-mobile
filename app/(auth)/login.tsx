import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthScaffold } from '../../src/components/auth/AuthScaffold';
import { AuthSocialButtons } from '../../src/components/auth/AuthSocialButtons';
import { PhoneInput } from '../../src/components/auth/PhoneInput';
import { AppInput } from '../../src/components/shared/AppInput';
import { Btn } from '../../src/components/shared/AppButton';
import { useApp } from '../../src/context/AppContext';
import { Fonts } from '../../src/constants/typography';
import { isEmail, isEthiopianPhone, normalizeEthiopianPhone } from '../../src/features/auth/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { login, socialLogin, sendPhoneOtp, user, isAuthLoading } = useApp();
  const passwordRef = useRef<TextInput>(null);
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthLoading || !user) return;
    router.replace('/(profile)/home');
  }, [user, isAuthLoading, router]);

  const handleLogin = async () => {
    Keyboard.dismiss();

    if (mode === 'email') {
      const value = email.trim();
      if (!value) {
        setError('Enter your email address.');
        return;
      }
      if (!password.trim()) {
        setError('Enter your password.');
        return;
      }
      if (!isEmail(value)) {
        setError('Enter a valid email address.');
        return;
      }
      setLoading(true);
      setError('');
      const result = await login(value.toLowerCase(), password);
      setLoading(false);
      if (!result.success) setError(result.message);
      return;
    }

    const value = phone.trim();
    if (!value) {
      setError('Enter your Ethiopian mobile number.');
      return;
    }
    if (!isEthiopianPhone(value)) {
      setError('Enter a valid Ethiopian mobile number.');
      return;
    }

    setLoading(true);
    setError('');
    const result = await sendPhoneOtp(normalizeEthiopianPhone(value), false);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }

    router.push({
      pathname: '/(auth)/otp-verification',
      params: {
        flow: 'signin',
        phone: normalizeEthiopianPhone(value),
      },
    });
  };

  const handleSocialLogin = async (provider: 'google' | 'apple' | 'facebook') => {
    setLoading(true); setError('');
    const result = await socialLogin(provider);
    setLoading(false);
    if (!result.success) setError(result.message);
  };

  return (
    <AuthScaffold
      showBack
      title="Welcome back"
      subtitle="Use email and password, or continue with a one-time phone code sent to your Ethiopian mobile number."
      footer={(
        <View style={styles.bottomLinks}>
          <Text style={styles.bottomText}>Don’t have an account?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.bottomLink}>Create one</Text>
          </TouchableOpacity>
        </View>
      )}
    >
      <View style={styles.sectionCard}>
        <Text style={styles.sectionLabel}>Quick access</Text>
        <AuthSocialButtons onPress={handleSocialLogin} disabled={loading} />
      </View>

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>or use your marketplace account</Text>
        <View style={styles.line} />
      </View>

      <View style={styles.formCard}>
        <View style={styles.modeSwitch}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setMode('email');
              setError('');
            }}
            style={[styles.modeButton, mode === 'email' ? styles.modeButtonActive : undefined]}
          >
            <Text style={[styles.modeButtonText, mode === 'email' ? styles.modeButtonTextActive : undefined]}>
              Email
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setMode('phone');
              setError('');
            }}
            style={[styles.modeButton, mode === 'phone' ? styles.modeButtonActive : undefined]}
          >
            <Text style={[styles.modeButtonText, mode === 'phone' ? styles.modeButtonTextActive : undefined]}>
              Phone OTP
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.formHeading}>Access your Bazaar account</Text>
        <Text style={styles.formSubheading}>
          Continue to your chats, saved items, addresses, orders, and payouts.
        </Text>

        {mode === 'email' ? (
          <AppInput
            label="Email address"
            leftIcon="mail-outline"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={() => passwordRef.current?.focus()}
            placeholder="you@example.com"
            hint="Use the email connected to your Bazaar account."
          />
        ) : (
          <PhoneInput
            value={phone}
            onChangeText={setPhone}
            hint="We’ll send a one-time sign-in code if this phone is linked to your account."
          />
        )}

        {mode === 'email' ? (
          <AppInput
            ref={passwordRef}
            label="Password"
            leftIcon="lock-closed-outline"
            isPassword
            value={password}
            onChangeText={setPassword}
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            placeholder="Enter your password"
            hint="Use your email password to sign in faster."
          />
        ) : (
          <View style={styles.phoneHintCard}>
            <Text style={styles.phoneHintTitle}>Faster phone access</Text>
            <Text style={styles.phoneHintText}>We’ll send a one-time 6-digit code. No password needed on this step.</Text>
          </View>
        )}

        <View style={styles.inlineRow}>
          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.inlineLink}>Forgot password?</Text>
          </TouchableOpacity>
          {mode === 'phone' ? (
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.inlineLink}>Use one-time code</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Btn title={mode === 'phone' ? 'Send code' : 'Sign in'} onPress={handleLogin} loading={loading} fullWidth size="lg" />
      </View>

      <View style={styles.noteStrip}>
        <Text style={styles.noteTitle}>Trusted sign in</Text>
        <Text style={styles.noteText}>Phone verification and secure sessions help keep marketplace activity safer.</Text>
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEF3F6',
    padding: 14,
  },
  sectionLabel: {
    marginBottom: 10,
    fontSize: 12,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 18,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDE5EA',
  },
  dividerText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#8A9AA5',
    fontFamily: Fonts.regular,
  },
  formCard: {
    borderRadius: 24,
    backgroundColor: '#F9FBFC',
    borderWidth: 1,
    borderColor: '#E7EEF2',
    padding: 16,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 18,
    backgroundColor: '#EEF4F6',
    padding: 4,
    marginBottom: 14,
  },
  modeButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  modeButtonText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#6C7D87',
    fontFamily: Fonts.medium,
  },
  modeButtonTextActive: {
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  formHeading: {
    fontSize: 22,
    lineHeight: 28,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
  formSubheading: {
    marginTop: 6,
    marginBottom: 18,
    fontSize: 14,
    lineHeight: 21,
    color: '#6C7D87',
    fontFamily: Fonts.regular,
  },
  inlineRow: {
    marginTop: 0,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  inlineLink: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#C54444',
    fontFamily: Fonts.medium,
    marginBottom: 12,
    textAlign: 'center',
  },
  phoneHintCard: {
    borderRadius: 18,
    backgroundColor: '#EEF8F5',
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
  },
  phoneHintTitle: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  phoneHintText: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#5E717C',
    fontFamily: Fonts.regular,
  },
  noteStrip: {
    marginTop: 16,
    borderRadius: 20,
    backgroundColor: '#ECF7F4',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  noteTitle: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  noteText: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: '#5E717C',
    fontFamily: Fonts.regular,
  },
  bottomLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  bottomText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#7A8A94',
    fontFamily: Fonts.regular,
  },
  bottomLink: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
});
