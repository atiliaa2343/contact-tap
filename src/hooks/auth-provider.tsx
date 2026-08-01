import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  clearPendingVerificationEmail,
  getPendingVerificationEmail,
  setPendingVerificationEmail,
} from '@/lib/auth/pending-verification';
import { useAuthSession, type AuthStatus } from './use-auth-session';
import { useAuthDeepLink } from './use-auth-deep-link';

export interface AuthContextValue {
  supabase: SupabaseClient | null;
  status: AuthStatus;
  pendingEmail: string | null;
  beginEmailVerification: (email: string) => Promise<void>;
  completeEmailVerification: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(
    () => (isSupabaseConfigured() ? getSupabaseClient() : null),
    []
  );
  const status = useAuthSession(supabase);
  useAuthDeepLink(supabase);

  const [rawPendingEmail, setRawPendingEmail] = useState<string | null>(null);
  const pendingEmail = status === 'signedIn' ? null : rawPendingEmail;

  useEffect(() => {
    let isMounted = true;
    getPendingVerificationEmail().then((email) => {
      if (isMounted) {
        setRawPendingEmail(email);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (status === 'signedIn' && rawPendingEmail) {
      clearPendingVerificationEmail();
    }
  }, [status, rawPendingEmail]);

  const beginEmailVerification = async (email: string) => {
    await setPendingVerificationEmail(email);
    setRawPendingEmail(email);
  };

  const completeEmailVerification = async () => {
    await clearPendingVerificationEmail();
    setRawPendingEmail(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({ supabase, status, pendingEmail, beginEmailVerification, completeEmailVerification }),
    [supabase, status, pendingEmail]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
