import * as SecureStore from 'expo-secure-store';

const PENDING_VERIFICATION_EMAIL_KEY = 'contact-tap.pendingVerificationEmail';

export async function setPendingVerificationEmail(email: string): Promise<void> {
  await SecureStore.setItemAsync(PENDING_VERIFICATION_EMAIL_KEY, email);
}

export async function getPendingVerificationEmail(): Promise<string | null> {
  return SecureStore.getItemAsync(PENDING_VERIFICATION_EMAIL_KEY);
}

export async function clearPendingVerificationEmail(): Promise<void> {
  await SecureStore.deleteItemAsync(PENDING_VERIFICATION_EMAIL_KEY);
}
