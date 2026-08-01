import { renderHook, waitFor, act } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../auth-provider';
import {
  clearPendingVerificationEmail,
  getPendingVerificationEmail,
  setPendingVerificationEmail,
} from '@/lib/auth/pending-verification';

jest.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: jest.fn(() => true),
  getSupabaseClient: jest.fn(() => ({ mockClient: true })),
}));

jest.mock('@/lib/auth/pending-verification', () => ({
  getPendingVerificationEmail: jest.fn().mockResolvedValue(null),
  setPendingVerificationEmail: jest.fn().mockResolvedValue(undefined),
  clearPendingVerificationEmail: jest.fn().mockResolvedValue(undefined),
}));

let mockStatus = 'signedOut';
jest.mock('../use-auth-session', () => ({
  useAuthSession: () => mockStatus,
}));

jest.mock('../use-auth-deep-link', () => ({
  useAuthDeepLink: jest.fn(),
}));

function wrapper({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe('AuthProvider / useAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStatus = 'signedOut';
    (getPendingVerificationEmail as jest.Mock).mockResolvedValue(null);
  });

  test('loads any already-pending verification email from storage on mount', async () => {
    (getPendingVerificationEmail as jest.Mock).mockResolvedValue('jordan@example.com');

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.pendingEmail).toBe('jordan@example.com'));
  });

  test('beginEmailVerification persists and exposes the email', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.pendingEmail).toBeNull());

    await act(async () => {
      await result.current.beginEmailVerification('new@example.com');
    });

    expect(setPendingVerificationEmail).toHaveBeenCalledWith('new@example.com');
    expect(result.current.pendingEmail).toBe('new@example.com');
  });

  test('completeEmailVerification clears the persisted and in-memory email', async () => {
    (getPendingVerificationEmail as jest.Mock).mockResolvedValue('jordan@example.com');
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.pendingEmail).toBe('jordan@example.com'));

    await act(async () => {
      await result.current.completeEmailVerification();
    });

    expect(clearPendingVerificationEmail).toHaveBeenCalled();
    expect(result.current.pendingEmail).toBeNull();
  });

  test('automatically clears the pending email once status becomes signedIn', async () => {
    (getPendingVerificationEmail as jest.Mock).mockResolvedValue('jordan@example.com');
    mockStatus = 'unverified';

    const { result, rerender } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.pendingEmail).toBe('jordan@example.com'));

    mockStatus = 'signedIn';
    rerender({});

    await waitFor(() => expect(result.current.pendingEmail).toBeNull());
    expect(clearPendingVerificationEmail).toHaveBeenCalled();
  });

  test('useAuth throws when used outside an AuthProvider', () => {
    const { result } = renderHook(() => {
      try {
        return useAuth();
      } catch (err) {
        return err;
      }
    });

    expect(result.current).toBeInstanceOf(Error);
  });
});
