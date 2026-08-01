# Tasks — Feature 1.1: User Sign Up

Ordered checklist, TDD (failing test → minimal implementation → refactor) for
each non-trivial item, per `.claude/rules/coding-standards.md`.

- [x] 1. Add test runner (`jest-expo`, `@testing-library/react-native`) and a
      `test` script; verify a placeholder test runs green.
- [x] 2. Add dependencies: `@supabase/supabase-js`, `expo-secure-store`,
      `expo-apple-authentication`, `@react-native-google-signin/google-signin`,
      `expo-auth-session`, `expo-crypto`, `expo-dev-client`.
- [x] 3. `lib/obsidianTheme.ts` — shared Obsidian design tokens (colors, fonts)
      so screens/components don't hardcode hex values individually.
- [x] 4. `lib/supabase.ts` — Supabase client factory with injectable storage
      adapter (defaults to `expo-secure-store`), reading
      `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Test:
      throws a clear error if env vars are missing; uses provided storage
      adapter.
- [x] 5. `lib/auth/validation.ts` — email format + password rule (>=8 chars,
      >=1 letter, >=1 digit). Test: table of valid/invalid cases for each.
- [x] 6. `lib/auth/appleSignIn.ts` — wraps `expo-apple-authentication`,
      exchanges identity token via `supabase.auth.signInWithIdToken`. Test:
      maps a successful native response to a session; maps user cancellation
      to a distinct "cancelled" result (not an error).
- [x] 7. `lib/auth/googleSignIn.ts` — wraps
      `@react-native-google-signin/google-signin` (native) with the same
      `signInWithIdToken` exchange. Test: same cancelled-vs-error mapping.
- [x] 8. `hooks/useAuthSession.ts` — subscribes to
      `supabase.auth.onAuthStateChange`; exposes
      `status: 'loading' | 'signedOut' | 'unverified' | 'signedIn'`. Test:
      each Supabase auth event maps to the correct status.
- [x] 9. `components/auth/auth-text-field.tsx` — Obsidian-styled text input
      with inline error slot. Test: renders label, value, and error text when
      passed.
- [x] 10. `components/auth/social-sign-in-button.tsx` — Apple/Google button;
       Apple variant renders only on iOS. Test: platform-conditional
       rendering.
- [x] 11. `components/auth/email-password-form.tsx` — email/password fields,
       client-side validation before submit, loading state disables submit,
       retains field values on error. Test: blocks submit on invalid
       input with specific messages; disables button while `isSubmitting`;
       calls `onSubmit` with trimmed values when valid.
- [x] 11a. `lib/auth/pending-verification.ts`, `lib/auth/parse-auth-callback-url.ts`,
       `hooks/use-auth-deep-link.ts`, `hooks/auth-provider.tsx` — not in the
       original plan; added because Supabase's default "Confirm email" flow
       returns no session until the link is clicked, so "pending
       verification" has to be tracked locally rather than read off session
       state. `AuthProvider` coordinates session status + the pending-email
       flag for the root layout and both auth screens.
- [x] 12. ~~`app/(auth)/_layout.tsx`~~ — dropped. The sign-up ↔ verify-email
       transition is entirely driven by auth state (`AuthProvider`), not user
       navigation, so a router stack added complexity without a deep-linkable
       route that anything needs. Also sidesteps a real risk: expo-router
       treats every file under `app/` as a route by default, and no ignore
       rule was confirmed for `__tests__`/`.test.tsx` files, so test files
       colocated there could have been bundled as routes.
- [x] 13. `components/auth/sign-up-screen.tsx` — composes `EmailPasswordForm` +
       `SocialSignInButton`s, wires to `supabase.auth.signUp` (with
       `emailRedirectTo` via `expo-linking`) / `appleSignIn` / `googleSignIn`,
       calls `beginEmailVerification` on email/password success. Test: shows
       "account already exists" inline error on Supabase's
       "already registered" message; calls `beginEmailVerification` with the
       submitted email on success; surfaces other Supabase errors verbatim.
- [x] 14. `components/auth/verify-email-screen.tsx` — gated screen; "Resend
       email" with 60s cooldown; manual "I've verified — continue" re-check.
       Test: resend disabled during cooldown, re-enabled and resends after;
       manual continue surfaces a waiting hint when not yet verified.
       Known limitation (see qa-report.md): the manual button can only
       re-check local session state — it cannot detect verification
       completed on a genuinely different device, since the Supabase anon
       client has no way to query that without a session or credentials.
- [x] 14a. `components/auth/auth-gate.tsx` — renders loading/sign-up/
       verify-email/children based on `useAuth()` status + pending email;
       wired into `app/_layout.tsx` alongside `AuthProvider`, wrapping the
       existing `AppTabs`. Fails safe to `AppTabs` when Supabase isn't
       configured, so `npm start` still works before a project exists.
- [x] 15. `.env.example` documenting the required Supabase/Google/Apple env
       vars.
- [x] 16. Run full test suite; all green.
