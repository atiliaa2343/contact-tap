import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { EmailPasswordForm } from './email-password-form';
import { SocialSignInButton } from './social-sign-in-button';
import { ObsidianTheme } from '@/constants/obsidian-theme';
import { signInWithApple } from '@/lib/auth/apple-sign-in';
import { signInWithGoogle } from '@/lib/auth/google-sign-in';
import { useAuth } from '@/hooks/auth-provider';

function mapSignUpError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes('already registered') || normalized.includes('already exists')) {
    return 'An account with this email already exists.';
  }
  return message;
}

export function SignUpScreen() {
  const { supabase, beginEmailVerification } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleEmailPasswordSubmit = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => {
    if (!supabase) {
      setSubmitError('Sign up is not available yet — check back soon.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: Linking.createURL('verify-callback') },
    });

    setIsSubmitting(false);

    if (error) {
      setSubmitError(mapSignUpError(error.message));
      return;
    }

    await beginEmailVerification(email);
  };

  const handleApple = async () => {
    if (!supabase) {
      return;
    }
    const result = await signInWithApple(supabase);
    if (result.status === 'error') {
      setSubmitError(result.message);
    }
  };

  const handleGoogle = async () => {
    if (!supabase) {
      return;
    }
    const result = await signInWithGoogle(supabase);
    if (result.status === 'error') {
      setSubmitError(result.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Your profile, one tap away from anyone you meet.</Text>

        <EmailPasswordForm
          onSubmit={handleEmailPasswordSubmit}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerLabel}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={styles.socialButtons}>
          <SocialSignInButton provider="apple" onPress={handleApple} />
          <SocialSignInButton provider="google" onPress={handleGoogle} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ObsidianTheme.color.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    gap: 24,
  },
  title: {
    color: ObsidianTheme.color.text,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: ObsidianTheme.font.display,
  },
  subtitle: {
    color: ObsidianTheme.color.textSecondary,
    fontSize: 15,
    marginTop: -16,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: ObsidianTheme.color.hairline,
  },
  dividerLabel: {
    color: ObsidianTheme.color.textSecondary,
    fontSize: 12,
  },
  socialButtons: {
    gap: 12,
  },
});
