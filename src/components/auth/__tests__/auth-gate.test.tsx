import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AuthGate } from '../auth-gate';

let mockAuth: { status: string; pendingEmail: string | null };

jest.mock('@/hooks/auth-provider', () => ({
  useAuth: () => mockAuth,
}));

jest.mock('../sign-up-screen', () => ({
  SignUpScreen: () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factories can't reference out-of-scope imports
    const { Text } = require('react-native');
    return <Text>sign-up-screen</Text>;
  },
}));

jest.mock('../verify-email-screen', () => ({
  VerifyEmailScreen: () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factories can't reference out-of-scope imports
    const { Text } = require('react-native');
    return <Text>verify-email-screen</Text>;
  },
}));

describe('AuthGate', () => {
  test('renders nothing while loading', () => {
    mockAuth = { status: 'loading', pendingEmail: null };
    render(
      <AuthGate>
        <Text>app-tabs</Text>
      </AuthGate>
    );

    expect(screen.queryByText('app-tabs')).toBeNull();
    expect(screen.queryByText('sign-up-screen')).toBeNull();
  });

  test('renders children when signed in', () => {
    mockAuth = { status: 'signedIn', pendingEmail: null };
    render(
      <AuthGate>
        <Text>app-tabs</Text>
      </AuthGate>
    );

    expect(screen.getByText('app-tabs')).toBeTruthy();
  });

  test('renders children when Supabase is not configured (fail-safe)', () => {
    mockAuth = { status: 'unconfigured', pendingEmail: null };
    render(
      <AuthGate>
        <Text>app-tabs</Text>
      </AuthGate>
    );

    expect(screen.getByText('app-tabs')).toBeTruthy();
  });

  test('renders the sign-up screen when signed out with no pending verification', () => {
    mockAuth = { status: 'signedOut', pendingEmail: null };
    render(
      <AuthGate>
        <Text>app-tabs</Text>
      </AuthGate>
    );

    expect(screen.getByText('sign-up-screen')).toBeTruthy();
  });

  test('renders the verify-email screen when unverified with a pending email', () => {
    mockAuth = { status: 'unverified', pendingEmail: 'jordan@example.com' };
    render(
      <AuthGate>
        <Text>app-tabs</Text>
      </AuthGate>
    );

    expect(screen.getByText('verify-email-screen')).toBeTruthy();
  });

  test('prefers the verify-email screen when a pending email exists even if status is signedOut', () => {
    mockAuth = { status: 'signedOut', pendingEmail: 'jordan@example.com' };
    render(
      <AuthGate>
        <Text>app-tabs</Text>
      </AuthGate>
    );

    expect(screen.getByText('verify-email-screen')).toBeTruthy();
  });
});
