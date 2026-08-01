import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SignUpScreen } from '../sign-up-screen';

const mockSignUp = jest.fn();
const mockBeginEmailVerification = jest.fn();

jest.mock('@/hooks/auth-provider', () => ({
  useAuth: () => ({
    supabase: { auth: { signUp: mockSignUp } },
    beginEmailVerification: mockBeginEmailVerification,
  }),
}));

jest.mock('@/lib/auth/apple-sign-in', () => ({
  signInWithApple: jest.fn(),
}));

jest.mock('@/lib/auth/google-sign-in', () => ({
  signInWithGoogle: jest.fn(),
}));

jest.mock('expo-linking', () => ({
  createURL: jest.fn(() => 'contact-tap://verify-callback'),
}));

const EMAIL_PLACEHOLDER = 'you@example.com';
const PASSWORD_PLACEHOLDER = 'At least 8 characters';

describe('SignUpScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('shows a specific error when Supabase reports the account already exists', async () => {
    mockSignUp.mockResolvedValue({ error: { message: 'User already registered' } });

    render(<SignUpScreen />);
    fireEvent.changeText(screen.getByPlaceholderText(EMAIL_PLACEHOLDER), 'jordan@example.com');
    fireEvent.changeText(screen.getByPlaceholderText(PASSWORD_PLACEHOLDER), 'abcd1234');
    fireEvent.press(screen.getByText('Create account'));

    await waitFor(() =>
      expect(screen.getByText('An account with this email already exists.')).toBeTruthy()
    );
    expect(mockBeginEmailVerification).not.toHaveBeenCalled();
  });

  test('begins email verification after a successful sign-up', async () => {
    mockSignUp.mockResolvedValue({ error: null });

    render(<SignUpScreen />);
    fireEvent.changeText(screen.getByPlaceholderText(EMAIL_PLACEHOLDER), 'jordan@example.com');
    fireEvent.changeText(screen.getByPlaceholderText(PASSWORD_PLACEHOLDER), 'abcd1234');
    fireEvent.press(screen.getByText('Create account'));

    await waitFor(() =>
      expect(mockBeginEmailVerification).toHaveBeenCalledWith('jordan@example.com')
    );
    expect(mockSignUp).toHaveBeenCalledWith({
      email: 'jordan@example.com',
      password: 'abcd1234',
      options: { emailRedirectTo: 'contact-tap://verify-callback' },
    });
  });

  test('surfaces other Supabase errors verbatim', async () => {
    mockSignUp.mockResolvedValue({ error: { message: 'Network request failed' } });

    render(<SignUpScreen />);
    fireEvent.changeText(screen.getByPlaceholderText(EMAIL_PLACEHOLDER), 'jordan@example.com');
    fireEvent.changeText(screen.getByPlaceholderText(PASSWORD_PLACEHOLDER), 'abcd1234');
    fireEvent.press(screen.getByText('Create account'));

    await waitFor(() => expect(screen.getByText('Network request failed')).toBeTruthy());
  });
});
