import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { ObsidianTheme } from '@/constants/obsidian-theme';

export interface SocialSignInButtonProps {
  provider: 'apple' | 'google';
  onPress: () => void;
  disabled?: boolean;
}

export function SocialSignInButton({ provider, onPress, disabled }: SocialSignInButtonProps) {
  if (provider === 'apple' && Platform.OS !== 'ios') {
    return null;
  }

  const label = provider === 'apple' ? 'Sign in with Apple' : 'Continue with Google';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        pressed ? styles.pressed : null,
        disabled ? styles.disabled : null,
      ]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: ObsidianTheme.color.surface,
    borderWidth: 1,
    borderColor: ObsidianTheme.color.hairline,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    color: ObsidianTheme.color.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
