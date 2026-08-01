import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/auth-provider';
import { SignUpScreen } from './sign-up-screen';
import { VerifyEmailScreen } from './verify-email-screen';

export function AuthGate({ children }: { children: ReactNode }) {
  const { status, pendingEmail } = useAuth();

  if (status === 'loading') {
    return null;
  }

  if (pendingEmail) {
    return <VerifyEmailScreen />;
  }

  if (status === 'signedIn' || status === 'unconfigured') {
    return <>{children}</>;
  }

  return <SignUpScreen />;
}
