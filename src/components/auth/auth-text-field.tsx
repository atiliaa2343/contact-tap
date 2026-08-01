import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { ObsidianTheme } from '@/constants/obsidian-theme';

export interface AuthTextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string | null;
}

export function AuthTextField({ label, error, ...inputProps }: AuthTextFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        placeholderTextColor={ObsidianTheme.color.textSecondary}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    color: ObsidianTheme.color.textSecondary,
    fontSize: 13,
    letterSpacing: 0.2,
  },
  input: {
    backgroundColor: ObsidianTheme.color.surface,
    borderWidth: 1,
    borderColor: ObsidianTheme.color.hairline,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: ObsidianTheme.color.text,
    fontSize: 16,
  },
  inputError: {
    borderColor: ObsidianTheme.color.danger,
  },
  error: {
    color: ObsidianTheme.color.danger,
    fontSize: 12,
  },
});
