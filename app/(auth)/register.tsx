import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthCheckbox } from '../../src/components/auth/AuthCheckbox';
import { AuthScaffold } from '../../src/components/auth/AuthScaffold';
import { AuthSocialButtons } from '../../src/components/auth/AuthSocialButtons';
import { PhoneInput } from '../../src/components/auth/PhoneInput';
import { AppInput } from '../../src/components/shared/AppInput';
import { Btn } from '../../src/components/shared/AppButton';
import { useApp } from '../../src/context/AppContext';
import { Fonts } from '../../src/constants/typography';
import { isEmail, isEthiopianPhone, normalizeEthiopianPhone, passwordError } from '../../src/features/auth/validation';

export default function RegisterScreen() {
  const router   = useRouter();
  const { register, socialLogin, user, isAuthLoading } = useApp();
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [phone,    setPhone]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    if (isAuthLoading || !user) return;
    router.replace('/(profile)/home');
  }, [user, isAuthLoading, router]);

  const handleRegister = async () => {
    Keyboard.dismiss();
    if (!name.trim()) { setError('Enter your full name.'); return; }
    if (!isEmail(email)) { setError('Enter a valid email address.'); return; }
    if (!isEthiopianPhone(phone)) { setError('Enter a valid Ethiopian mobile number.'); return; }
    const pwError = passwordError(password);
    if (pwError) { setError(pwError); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (!acceptedTerms) { setError('Accept the terms to create your account.'); return; }
    setLoading(true); setError('');
    const res = await register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: normalizeEthiopianPhone(phone),
    });
    setLoading(false);
    if (!res.success) setError(res.message);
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
      title="Create your account"
      subtitle="One clean account for buying, selling, offers, delivery updates, and marketplace messages."
      footer={(
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.footerLink}>Sign in</Text>
          </TouchableOpacity>
        </View>
      )}
    >
      <View style={styles.sectionCard}>
        <Text style={styles.sectionLabel}>Faster setup</Text>
        <AuthSocialButtons onPress={handleSocialLogin} disabled={loading} />
      </View>

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>or create with email and phone</Text>
        <View style={styles.line} />
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formHeading}>Start your Bazaar account</Text>
        <Text style={styles.formSubheading}>
          One profile for buying, selling, chats, delivery preferences, and secure marketplace activity.
        </Text>

        <AppInput
          label="Full name"
          leftIcon="person-outline"
          value={name}
          onChangeText={setName}
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          placeholder="Abebe Kebede"
          autoCapitalize="words"
        />
        <AppInput
          ref={emailRef}
          label="Email address"
          leftIcon="mail-outline"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          returnKeyType="next"
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={() => passwordRef.current?.focus()}
          placeholder="you@example.com"
        />
        <PhoneInput
          value={phone}
          onChangeText={setPhone}
          hint="Use your main Ethiopian mobile number for delivery calls and account recovery."
        />
        <AppInput
          ref={passwordRef}
          label="Password"
          leftIcon="lock-closed-outline"
          isPassword
          value={password}
          onChangeText={setPassword}
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          placeholder="At least 8 characters"
          hint="Use 8 or more characters with a mix you can remember."
        />
        <AppInput
          ref={confirmRef}
          label="Confirm password"
          leftIcon="lock-closed-outline"
          isPassword
          value={confirm}
          onChangeText={setConfirm}
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleRegister}
          placeholder="Repeat your password"
        />

        <AuthCheckbox
          checked={acceptedTerms}
          onPress={() => setAcceptedTerms((current) => !current)}
          label="I agree to the Terms of Service and confirm that my listings and messages will follow Bazaar marketplace rules."
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Btn title="Create account" onPress={handleRegister} loading={loading} fullWidth size="lg" style={{ marginTop: 18 }} />
      </View>

      <View style={styles.noteStrip}>
        <Text style={styles.noteTitle}>Built for safer trading</Text>
        <Text style={styles.noteText}>Verified phone access, clearer profiles, and secure chats help reduce low-trust activity.</Text>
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
  errorText: {
    marginTop: 12,
    fontSize: 13,
    lineHeight: 18,
    color: '#C54444',
    textAlign: 'center',
    fontFamily: Fonts.medium,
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#7A8A94',
    fontFamily: Fonts.regular,
  },
  footerLink: {
    fontSize: 13,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
});
