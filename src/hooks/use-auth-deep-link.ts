import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import type { SupabaseClient } from '@supabase/supabase-js';
import { parseAuthCallbackUrl } from '@/lib/auth/parse-auth-callback-url';

export function useAuthDeepLink(supabase: SupabaseClient | null): void {
  useEffect(() => {
    if (!supabase) {
      return;
    }

    const handleUrl = (url: string) => {
      const parsed = parseAuthCallbackUrl(url);
      if (!parsed) {
        return;
      }
      if (parsed.type === 'code') {
        supabase.auth.exchangeCodeForSession(parsed.code);
      } else {
        supabase.auth.setSession({
          access_token: parsed.accessToken,
          refresh_token: parsed.refreshToken,
        });
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) {
        handleUrl(url);
      }
    });

    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    return () => {
      subscription.remove();
    };
  }, [supabase]);
}
