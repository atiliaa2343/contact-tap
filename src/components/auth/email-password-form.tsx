import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthTextField } from './auth-text-field';
import { validateEmail, validatePassword } from '@/lib/auth/validation';
import { ObsidianTheme } from '@/constants/obsidian-theme';

export interface EmailPasswordFormProps {
  onSubmit: (values: { email: string; password: string }) => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

export function EmailPasswordForm({
  onSubmit,
  isSubmitting = false,
  submitError = null,
}: EmailPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmedEmail = email.trim();
    const nextEmailError = validateEmail(trimmedEmail);
    const nextPasswordError = validatePassword(password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    onSubmit({ email: trimmedEmail, password });
  };

  return (
    <View style={styles.container}>
      <AuthTextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={emailError}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="you@example.com"
      />
      <AuthTextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        secureTextEntry
        textContentType="newPassword"
        placeholder="At least 8 characters"
      />
      {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}
      <Pressable
        accessibilityRole="button"
        onPress={handleSubmit}
        disabled={isSubmitting}
        style={({ pressed }) => [
          styles.submit,
          pressed ? styles.pressed : null,
          isSubmitting ? styles.disabled : null,
        ]}>
        <Text style={styles.submitLabel}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  submitError: {
    color: ObsidianTheme.color.danger,
    fontSize: 13,
  },
  submit: {
    backgroundColor: ObsidianTheme.color.gold,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
  submitLabel: {
    color: '#141009',
    fontSize: 16,
    fontWeight: '700',
  },
});
