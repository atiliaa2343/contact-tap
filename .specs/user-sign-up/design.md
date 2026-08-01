# Design — Feature 1.1: User Sign Up

## Approach

Adopt **Supabase** (Postgres + Auth) as the backend, over Firebase. Contact Tap
will soon need a relational store for profiles, links, and saved connections —
Supabase gives that plus Auth (email/password with built-in verification email,
and OAuth/id-token sign-in for Apple and Google) behind a single client library,
with open-source Postgres underneath rather than a proprietary NoSQL store.
See Tradeoffs below.

Native Apple/Google Sign In require native modules unavailable in Expo Go, so
this feature also introduces **Expo Dev Client** as the local run target.

## Architecture / Components

```
lib/
  supabase.ts                  Supabase client singleton; session persisted
                                via expo-secure-store adapter.
  auth/
    appleSignIn.ts             Wraps expo-apple-authentication -> identityToken
                                -> supabase.auth.signInWithIdToken.
    googleSignIn.ts            Wraps @react-native-google-signin/google-signin
                                (native) / expo-auth-session (web) -> idToken
                                -> supabase.auth.signInWithIdToken.
hooks/
  useAuthSession.ts             Wraps supabase.auth.onAuthStateChange; exposes
                                status: 'loading' | 'signedOut' | 'unverified'
                                | 'signedIn'.
app/
  (auth)/
    _layout.tsx                 Auth stack layout, Obsidian theme applied.
    sign-up.tsx                 Email/password form + social buttons.
    verify-email.tsx             Gated "check your email" screen.
components/
  auth/
    EmailPasswordForm.tsx
    SocialSignInButton.tsx
    AuthTextField.tsx
```

## Data flow

1. **Email/password**: form → `supabase.auth.signUp({ email, password })` →
   Supabase sends the verification email (built-in, no custom email service
   needed) → app navigates to `verify-email` → `useAuthSession` listens for
   `onAuthStateChange` / re-checks `getUser()` on app-foreground → once
   `email_confirmed_at` is set, route to app root.
2. **Apple**: `expo-apple-authentication` native sheet → `identityToken` →
   `supabase.auth.signInWithIdToken({ provider: 'apple', token })` → Supabase
   creates/links the user; session returned immediately, verified implicitly.
3. **Google**: `@react-native-google-signin/google-signin` (iOS/Android) or
   `expo-auth-session` (web) → `idToken` →
   `supabase.auth.signInWithIdToken({ provider: 'google', token })`.
4. **Session persistence**: Supabase client uses an `expo-secure-store` storage
   adapter so sessions survive app restarts. `useAuthSession` re-hydrates on
   launch and resolves to `verify-email` vs. signed-in root accordingly.
5. **Deep-link verification**: `contact-tap://verify-callback` handled via
   `expo-linking`, triggering an immediate session re-check when the app
   receives it while foregrounded/backgrounded.

## Visual (Obsidian)

- Background `#0B0A0C`; input/button surface `#211C22`; hairline
  `rgba(198,161,91,0.20)` for borders and dividers.
- Primary CTA and links in gold `#C6A15B`; primary button fill uses the
  `#E8CB86 → #B4863A` gradient.
- Screen headline ("Create your account") in Fraunces (serif, semibold);
  form labels/body in the system sans stack; the "Resend email" cooldown
  countdown in system monospace, consistent with the existing mockup's use of
  mono for small status text.

## Tradeoffs considered

- **Supabase vs. Firebase**: Firebase's native RN tooling
  (`@react-native-firebase`) is slightly more turnkey for Apple/Google sign-in,
  but commits the data model to Firestore/NoSQL. This app's next features
  (profiles, links, saved connections) are inherently relational. Supabase
  covers every method this feature needs (email/password with verification,
  Apple, Google) through one client, on Postgres with Row Level Security.
  **Chosen: Supabase.**
- **Expo Go vs. Dev Client**: native Apple/Google Sign In modules don't run in
  Expo Go. Adopting Expo Dev Client now avoids a disruptive migration later.
  **Chosen: Expo Dev Client.**
- **Deep link vs. polling for verification**: deep link handles the common case
  (tapping the email link on the same device); the manual "I've verified —
  continue" button covers the case where verification happens elsewhere (e.g.
  a different device or email client). **Chosen: both, deep link primary.**

## Deployment

Planned for from the start, since production submission is imminent, not deferred:

- **EAS Build profiles** in `eas.json`: `development` (dev client, debug
  signing, dev Supabase project), `preview` (internal TestFlight/APK, same
  Supabase project as production or a staging one), `production` (release
  signing, production Supabase project). Each profile supplies its own
  `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` — no single
  shared `.env` across environments.
- **Android release keystore & Google Sign-In**: Google OAuth client IDs are
  bound to a SHA-1 fingerprint. The debug keystore's SHA-1 (used in the `development`
  profile) is different from the release keystore EAS generates/holds for
  `production`. Both SHA-1s must be registered as separate Android OAuth
  client IDs in the Google Cloud project, or Google Sign-In will work in dev
  and silently fail in the production build. Action: register both
  fingerprints as soon as the release keystore exists (EAS creates/manages it
  — `eas credentials` surfaces the SHA-1).
- **Google Cloud project**: a free Google Cloud Console project (not a paid
  account) is required to create the OAuth 2.0 Client IDs (iOS, Android, Web)
  Google Sign-In needs. This is independent of the Google Play Console
  developer account ($25 one-time), which is only needed later to publish the
  Android build to the Play Store — not required for Sign-In itself.
- **Apple Sign In capability**: the App ID (bundle identifier) in the Apple
  Developer account must have "Sign In with Apple" enabled before a
  production build can use it; this is a one-time console step, already
  unblocked since an Apple Developer Program account exists.
- **Deep link / redirect registration**: the production app scheme (and any
  associated universal link domain, if added later) must be added to
  Supabase's Auth redirect allowlist separately from the dev scheme —
  otherwise the verification-email link works in dev and 404s/rejects in
  production.
- **App Store review**: Guideline 4.8 (Apple Sign In required alongside
  Google Sign In) is enforced at submission time — no code implication beyond
  what's already planned, but it will block review if Apple Sign In is ever
  removed while Google Sign In remains.

## Open risks

- Apple Developer Program is confirmed set up; a Google Cloud project/OAuth
  client is still pending (see Deployment). Until it exists, Google Sign In is
  implemented against a gated env var and can't be exercised end-to-end with
  real credentials.
- No Supabase project exists yet. Software Engineer should use
  `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` env vars with a
  `.env.example`, and keep the Supabase client injectable/mockable so unit tests
  don't require a live project.
- No test runner installed yet — first implementation task is adding
  `jest-expo` + `@testing-library/react-native`, per the TDD requirement in
  `.claude/rules/coding-standards.md`.
