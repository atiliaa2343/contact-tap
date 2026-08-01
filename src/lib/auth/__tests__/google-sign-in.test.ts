import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { signInWithGoogle } from '../google-sign-in';

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    hasPlayServices: jest.fn().mockResolvedValue(true),
    signIn: jest.fn(),
  },
  isSuccessResponse: (response: any) => response.type === 'success',
  isCancelledResponse: (response: any) => response.type === 'cancelled',
}));

function makeSupabase(signInWithIdToken: jest.Mock) {
  return { auth: { signInWithIdToken } } as any;
}

describe('signInWithGoogle', () => {
  beforeEach(() => {
    (GoogleSignin.signIn as jest.Mock).mockReset();
  });

  test('exchanges the ID token and reports success', async () => {
    (GoogleSignin.signIn as jest.Mock).mockResolvedValue({
      type: 'success',
      data: { idToken: 'google-id-token' },
    });
    const signInWithIdToken = jest.fn().mockResolvedValue({ error: null });

    const result = await signInWithGoogle(makeSupabase(signInWithIdToken));

    expect(signInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'google-id-token',
    });
    expect(result).toEqual({ status: 'success' });
  });

  test('maps user cancellation to a cancelled result, not an error', async () => {
    (GoogleSignin.signIn as jest.Mock).mockResolvedValue({
      type: 'cancelled',
      data: null,
    });

    const result = await signInWithGoogle(makeSupabase(jest.fn()));

    expect(result).toEqual({ status: 'cancelled' });
  });

  test('reports an error when no ID token is returned', async () => {
    (GoogleSignin.signIn as jest.Mock).mockResolvedValue({
      type: 'success',
      data: { idToken: null },
    });

    const result = await signInWithGoogle(makeSupabase(jest.fn()));

    expect(result.status).toBe('error');
  });

  test('reports an error when Supabase rejects the token exchange', async () => {
    (GoogleSignin.signIn as jest.Mock).mockResolvedValue({
      type: 'success',
      data: { idToken: 'google-id-token' },
    });
    const signInWithIdToken = jest.fn().mockResolvedValue({
      error: { message: 'Invalid token' },
    });

    const result = await signInWithGoogle(makeSupabase(signInWithIdToken));

    expect(result).toEqual({ status: 'error', message: 'Invalid token' });
  });
});
