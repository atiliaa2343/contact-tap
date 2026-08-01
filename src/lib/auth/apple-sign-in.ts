import * as AppleAuthentication from 'expo-apple-authentication';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SignInResult } from './sign-in-result';

export async function signInWithApple(supabase: SupabaseClient): Promise<SignInResult> {
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { status: 'error', message: 'Apple did not return an identity token.' };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });

    if (error) {
      return { status: 'error', message: error.message };
    }

    return { status: 'success' };
  } catch (err) {
    if (isCancellation(err)) {
      return { status: 'cancelled' };
    }
    return {
      status: 'error',
      message: err instanceof Error ? err.message : 'Apple sign-in failed.',
    };
  }
}

function isCancellation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 'ERR_REQUEST_CANCELED'
  );
}
