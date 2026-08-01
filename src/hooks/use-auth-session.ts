import { useEffect, useState } from 'react';
import type { Session, SupabaseClient } from '@supabase/supabase-js';

export type AuthStatus = 'loading' | 'signedOut' | 'unverified' | 'signedIn' | 'unconfigured';

type SessionStatus = Exclude<AuthStatus, 'unconfigured'>;

function statusForSession(session: Session | null): SessionStatus {
  if (!session) {
    return 'signedOut';
  }
  return session.user.email_confirmed_at ? 'signedIn' : 'unverified';
}

export function useAuthSession(supabase: SupabaseClient | null): AuthStatus {
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('loading');

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSessionStatus(statusForSession(data.session));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionStatus(statusForSession(session));
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  return supabase ? sessionStatus : 'unconfigured';
}
