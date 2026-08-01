import * as AppleAuthentication from 'expo-apple-authentication';
import { signInWithApple } from '../apple-sign-in';

jest.mock('expo-apple-authentication', () => ({
  signInAsync: jest.fn(),
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
}));

function makeSupabase(signInWithIdToken: jest.Mock) {
  return { auth: { signInWithIdToken } } as any;
}

describe('signInWithApple', () => {
  beforeEach(() => {
    (AppleAuthentication.signInAsync as jest.Mock).mockReset();
  });

  test('exchanges the identity token and reports success', async () => {
    (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
      identityToken: 'apple-id-token',
    });
    const signInWithIdToken = jest.fn().mockResolvedValue({ error: null });
    const supabase = makeSupabase(signInWithIdToken);

    const result = await signInWithApple(supabase);

    expect(signInWithIdToken).toHaveBeenCalledWith({
      provider: 'apple',
      token: 'apple-id-token',
    });
    expect(result).toEqual({ status: 'success' });
  });

  test('maps user cancellation to a cancelled result, not an error', async () => {
    (AppleAuthentication.signInAsync as jest.Mock).mockRejectedValue({
      code: 'ERR_REQUEST_CANCELED',
    });

    const result = await signInWithApple(makeSupabase(jest.fn()));

    expect(result).toEqual({ status: 'cancelled' });
  });

  test('reports an error when no identity token is returned', async () => {
    (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
      identityToken: null,
    });

    const result = await signInWithApple(makeSupabase(jest.fn()));

    expect(result.status).toBe('error');
  });

  test('reports an error when Supabase rejects the token exchange', async () => {
    (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
      identityToken: 'apple-id-token',
    });
    const signInWithIdToken = jest.fn().mockResolvedValue({
      error: { message: 'Invalid token' },
    });

    const result = await signInWithApple(makeSupabase(signInWithIdToken));

    expect(result).toEqual({ status: 'error', message: 'Invalid token' });
  });
});
