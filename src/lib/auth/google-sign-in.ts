import {
  GoogleSignin,
  isCancelledResponse,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SignInResult } from './sign-in-result';

export async function signInWithGoogle(supabase: SupabaseClient): Promise<SignInResult> {
  try {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();

    if (isCancelledResponse(response)) {
      return { status: 'cancelled' };
    }

    if (!isSuccessResponse(response) || !response.data.idToken) {
      return { status: 'error', message: 'Google did not return an ID token.' };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: response.data.idToken,
    });

    if (error) {
      return { status: 'error', message: error.message };
    }

    return { status: 'success' };
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? err.message : 'Google sign-in failed.',
    };
  }
}
