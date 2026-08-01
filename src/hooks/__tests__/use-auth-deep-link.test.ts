import * as Linking from 'expo-linking';
import { renderHook } from '@testing-library/react-native';
import { useAuthDeepLink } from '../use-auth-deep-link';

jest.mock('expo-linking', () => ({
  getInitialURL: jest.fn().mockResolvedValue(null),
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
}));

function makeSupabase() {
  return {
    auth: {
      exchangeCodeForSession: jest.fn().mockResolvedValue({ error: null }),
      setSession: jest.fn().mockResolvedValue({ error: null }),
    },
  } as any;
}

async function flushMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
}

describe('useAuthDeepLink', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (Linking.getInitialURL as jest.Mock).mockResolvedValue(null);
    (Linking.addEventListener as jest.Mock).mockReturnValue({ remove: jest.fn() });
  });

  test('does nothing when supabase is not configured', async () => {
    renderHook(() => useAuthDeepLink(null));
    await flushMicrotasks();

    expect(Linking.getInitialURL).not.toHaveBeenCalled();
    expect(Linking.addEventListener).not.toHaveBeenCalled();
  });

  test('exchanges a code from the cold-start URL', async () => {
    (Linking.getInitialURL as jest.Mock).mockResolvedValue(
      'contact-tap://verify-callback?code=abc123'
    );
    const supabase = makeSupabase();

    renderHook(() => useAuthDeepLink(supabase));
    await flushMicrotasks();

    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('abc123');
  });

  test('sets the session from cold-start tokens', async () => {
    (Linking.getInitialURL as jest.Mock).mockResolvedValue(
      'contact-tap://verify-callback#access_token=at123&refresh_token=rt456'
    );
    const supabase = makeSupabase();

    renderHook(() => useAuthDeepLink(supabase));
    await flushMicrotasks();

    expect(supabase.auth.setSession).toHaveBeenCalledWith({
      access_token: 'at123',
      refresh_token: 'rt456',
    });
  });

  test('handles a URL event received while the app is open', async () => {
    let urlListener: ((event: { url: string }) => void) | undefined;
    (Linking.addEventListener as jest.Mock).mockImplementation((_event, listener) => {
      urlListener = listener;
      return { remove: jest.fn() };
    });
    const supabase = makeSupabase();

    renderHook(() => useAuthDeepLink(supabase));
    await flushMicrotasks();

    urlListener?.({ url: 'contact-tap://verify-callback?code=xyz789' });
    await flushMicrotasks();

    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('xyz789');
  });

  test('ignores unrelated URLs', async () => {
    (Linking.getInitialURL as jest.Mock).mockResolvedValue('contact-tap://some-other-screen');
    const supabase = makeSupabase();

    renderHook(() => useAuthDeepLink(supabase));
    await flushMicrotasks();

    expect(supabase.auth.exchangeCodeForSession).not.toHaveBeenCalled();
    expect(supabase.auth.setSession).not.toHaveBeenCalled();
  });

  test('removes the URL event subscription on unmount', async () => {
    const remove = jest.fn();
    (Linking.addEventListener as jest.Mock).mockReturnValue({ remove });
    const supabase = makeSupabase();

    const { unmount } = renderHook(() => useAuthDeepLink(supabase));
    await flushMicrotasks();

    unmount();

    expect(remove).toHaveBeenCalled();
  });
});
