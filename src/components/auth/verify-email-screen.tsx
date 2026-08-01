import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ObsidianTheme } from '@/constants/obsidian-theme';
import { useAuth } from '@/hooks/auth-provider';

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyEmailScreen() {
  const { supabase, pendingEmail } = useAuth();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown === 0) {
      return;
    }
    const timer = setTimeout(() => {
      setCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!supabase || !pendingEmail || cooldown > 0) {
      return;
    }

    setStatusMessage(null);
    const { error } = await supabase.auth.resend({ type: 'signup', email: pendingEmail });
    setStatusMessage(error ? error.message : 'Verification email sent.');
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  const handleManualContinue = async () => {
    if (!supabase) {
      return;
    }

    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setStatusMessage(
        "Still waiting — open the verification link on this device, then we'll continue automatically."
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We sent a verification link to {pendingEmail ?? 'your email address'}.
        </Text>

        {statusMessage ? <Text style={styles.status}>{statusMessage}</Text> : null}

        <Pressable
          accessibilityRole="button"
          disabled={cooldown > 0}
          onPress={handleResend}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed ? styles.pressed : null,
            cooldown > 0 ? styles.disabled : null,
          ]}>
          <Text style={styles.secondaryLabel}>
            {cooldown > 0 ? `Resend email (${cooldown}s)` : 'Resend email'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={handleManualContinue}
          style={({ pressed }) => [styles.primaryButton, pressed ? styles.pressed : null]}>
          <Text style={styles.primaryLabel}>I&apos;ve verified — continue</Text>
        </Pressable>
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
    gap: 20,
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
  },
  status: {
    color: ObsidianTheme.color.gold,
    fontSize: 13,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: ObsidianTheme.color.hairline,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryLabel: {
    color: ObsidianTheme.color.textSecondary,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  primaryButton: {
    backgroundColor: ObsidianTheme.color.gold,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryLabel: {
    color: '#141009',
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
});
