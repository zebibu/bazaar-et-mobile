import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthScaffold } from '../../src/components/auth/AuthScaffold';
import { AppInput } from '../../src/components/shared/AppInput';
import { Btn } from '../../src/components/shared/AppButton';
import { useApp } from '../../src/context/AppContext';
import { Fonts } from '../../src/constants/typography';
import { passwordError } from '../../src/features/auth/validation';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { updatePassword } = useApp();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    const pwError = passwordError(password);
    if (pwError) {
      setError(pwError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    const result = await updatePassword(password);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }

    setSuccess(true);
  };

  return (
    <AuthScaffold
      showBack={!success}
      title={success ? 'Password updated' : 'Set a new password'}
      subtitle={success
        ? 'Your account is ready to use again.'
        : 'Choose a new password you will use for Bazaar sign in on this device.'}
    >
      {success ? (
        <View style={styles.successCard}>
          <Text style={styles.successTitle}>All set</Text>
          <Text style={styles.successText}>
            Your password has been changed successfully. You can now continue to your marketplace account.
          </Text>
          <Btn title="Go to home" onPress={() => router.replace('/(profile)/home')} fullWidth size="lg" style={{ marginTop: 22 }} />
        </View>
      ) : (
        <>
          <AppInput
            label="New password"
            leftIcon="lock-closed-outline"
            isPassword
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
            hint="Use a strong password you haven’t used before."
          />
          <AppInput
            label="Confirm new password"
            leftIcon="lock-closed-outline"
            isPassword
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repeat your new password"
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <Btn title="Save new password" onPress={handleSubmit} loading={loading} fullWidth size="lg" />
        </>
      )}
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  errorText: {
    marginBottom: 12,
    fontSize: 13,
    lineHeight: 18,
    color: '#C54444',
    textAlign: 'center',
    fontFamily: Fonts.medium,
  },
  successCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  successTitle: {
    fontSize: 24,
    lineHeight: 30,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
  successText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
    color: '#697A85',
    fontFamily: Fonts.regular,
  },
});
