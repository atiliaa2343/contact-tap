import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { VerifyEmailScreen } from '../verify-email-screen';

const mockResend = jest.fn();
const mockGetSession = jest.fn();

jest.mock('@/hooks/auth-provider', () => ({
  useAuth: () => ({
    supabase: { auth: { resend: mockResend, getSession: mockGetSession } },
    pendingEmail: 'jordan@example.com',
  }),
}));

describe('VerifyEmailScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockResend.mockResolvedValue({ error: null });
    mockGetSession.mockResolvedValue({ data: { session: null } });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('shows the pending email address', () => {
    render(<VerifyEmailScreen />);

    expect(screen.getByText(/jordan@example\.com/)).toBeTruthy();
  });

  test('disables resend during the initial 60s cooldown', () => {
    render(<VerifyEmailScreen />);

    expect(screen.getByText('Resend email (60s)')).toBeTruthy();
  });

  test('enables resend once the cooldown reaches zero, and pressing it resends and restarts the cooldown', async () => {
    render(<VerifyEmailScreen />);

    for (let i = 0; i < 60; i += 1) {
      await act(async () => {
        await jest.advanceTimersByTimeAsync(1000);
      });
    }

    expect(screen.getByText('Resend email')).toBeTruthy();

    fireEvent.press(screen.getByText('Resend email'));
    await act(async () => {});

    expect(mockResend).toHaveBeenCalledWith({ type: 'signup', email: 'jordan@example.com' });
    expect(screen.getByText('Resend email (60s)')).toBeTruthy();
  });

  test('does not resend while the cooldown is still active', async () => {
    render(<VerifyEmailScreen />);

    fireEvent.press(screen.getByText('Resend email (60s)'));
    await act(async () => {});

    expect(mockResend).not.toHaveBeenCalled();
  });

  test('manual continue shows a waiting hint when not yet verified', async () => {
    render(<VerifyEmailScreen />);

    fireEvent.press(screen.getByText("I've verified — continue"));

    await waitFor(() =>
      expect(screen.getByText(/open the verification link on this device/i)).toBeTruthy()
    );
  });
});
