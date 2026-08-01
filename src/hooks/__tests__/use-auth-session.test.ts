import { renderHook, waitFor, act } from '@testing-library/react-native';
import { useAuthSession } from '../use-auth-session';

function makeSupabase(initialSession: any) {
  let authStateCallback: (event: string, session: any) => void = () => {};
  const unsubscribe = jest.fn();

  return {
    client: {
      auth: {
        getSession: jest.fn().mockResolvedValue({ data: { session: initialSession } }),
        onAuthStateChange: jest.fn((callback: any) => {
          authStateCallback = callback;
          return { data: { subscription: { unsubscribe } } };
        }),
      },
    } as any,
    emit(event: string, session: any) {
      authStateCallback(event, session);
    },
    unsubscribe,
  };
}

describe('useAuthSession', () => {
  test('starts as loading', async () => {
    const { client } = makeSupabase(null);
    const { result } = renderHook(() => useAuthSession(client));

    expect(result.current).toBe('loading');

    // Flush the pending getSession() resolution so it doesn't leak into the next test.
    await waitFor(() => expect(result.current).toBe('signedOut'));
  });

  test('resolves to signedOut when there is no session', async () => {
    const { client } = makeSupabase(null);
    const { result } = renderHook(() => useAuthSession(client));

    await waitFor(() => expect(result.current).toBe('signedOut'));
  });

  test("resolves to unverified when the session's email isn't confirmed", async () => {
    const { client } = makeSupabase({ user: { email_confirmed_at: null } });
    const { result } = renderHook(() => useAuthSession(client));

    await waitFor(() => expect(result.current).toBe('unverified'));
  });

  test("resolves to signedIn when the session's email is confirmed", async () => {
    const { client } = makeSupabase({ user: { email_confirmed_at: '2026-01-01T00:00:00Z' } });
    const { result } = renderHook(() => useAuthSession(client));

    await waitFor(() => expect(result.current).toBe('signedIn'));
  });

  test('updates status when the auth state changes', async () => {
    const { client, emit } = makeSupabase(null);
    const { result } = renderHook(() => useAuthSession(client));

    await waitFor(() => expect(result.current).toBe('signedOut'));

    act(() => {
      emit('SIGNED_IN', { user: { email_confirmed_at: '2026-01-01T00:00:00Z' } });
    });

    expect(result.current).toBe('signedIn');
  });

  test('unsubscribes on unmount', async () => {
    const { client, unsubscribe } = makeSupabase(null);
    const { unmount, result } = renderHook(() => useAuthSession(client));

    await waitFor(() => expect(result.current).toBe('signedOut'));

    unmount();

    expect(unsubscribe).toHaveBeenCalled();
  });

  test('returns unconfigured immediately when there is no client, without subscribing', () => {
    const { result } = renderHook(() => useAuthSession(null));

    expect(result.current).toBe('unconfigured');
  });
});
