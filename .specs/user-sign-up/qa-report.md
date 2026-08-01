# QA Report — Feature 1.1: User Sign Up

## Verdict: PASS, with three findings the product owner should see before shipping

**Product decisions (confirmed 2026-08-01):**
- Cross-device manual-verification gap → accepted as a documented limitation,
  not blocking. Same-device auto-continue is the primary path and works fully.
- Google Sign In on web → deferred. Will be tested once a Google Cloud OAuth
  client exists; `expo-auth-session` stays a fallback if the native library's
  web shim doesn't work.

Test suite: 86/86 passing across 15 suites. `tsc --noEmit` and `expo lint` are
clean except for issues that pre-date this feature (see "Out of scope" below).

## Acceptance criteria — pass/fail

### 1. Create account — email & password
- Valid input creates account, moves to verify-email state — **PASS**
- Duplicate email shows "An account with this email already exists." — **PASS**
- Weak password blocked client-side with specific message — **PASS**
- Malformed email blocked client-side — **PASS**
- Loading state disables the submit control — **PASS**
- Network/server error: inline retryable error, fields retained — **PASS**
  (retention is a property of `EmailPasswordForm` owning its own field state;
  covered directly by the client-validation-failure test, not by a dedicated
  network-error-retention test — behavior is correct but that specific case
  isn't independently asserted)

### 2. Apple Sign In
- Opens native sheet, success creates + signs in immediately — **PASS**
- Hide My Email relay — **PASS** (handled by Apple/Supabase; no client logic needed)
- Cancellation returns silently, no error — **PASS**
- Button iOS-only — **PASS**
- Offered alongside Google (Guideline 4.8) — **PASS** (both buttons always render together)

### 3. Google Sign In
- Opens OAuth flow, success creates + signs in immediately — **PASS** (native, iOS/Android)
- Cancellation returns silently, no error — **PASS**
- **Available on iOS, Android, and web — UNVERIFIED / LIKELY INCOMPLETE.**
  `design.md` called for `expo-auth-session` on web; the implementation only
  wires the native `@react-native-google-signin/google-signin` client. That
  package ships its own web shim, so it may work automatically when Metro
  bundles for web — but this was never exercised (no credentials, no browser
  test), and `GoogleSignin.hasPlayServices()` in particular is an
  Android-native concept whose web behavior is unconfirmed. **Recommend
  testing the web path with real Google OAuth credentials before claiming web
  support, or narrowing this feature's scope to iOS/Android only.**

### 4. Verify email (email/password path only)
- Verification email sent automatically, lands on "Check your email" —
  **PASS**, contingent on the Supabase project having "Confirm email" enabled
  (external dashboard config, not code — see Prerequisites)
- **"A session exists but is gated on verified state" — FAIL as literally
  written; requirements.md's own text is inaccurate.** Supabase's default
  behavior (confirmed by reading `@supabase/auth-js`'s source in
  `node_modules`) is that `signUp()` returns **no session at all** until the
  link is clicked — not a session with an unconfirmed email. The
  implementation was built around the real behavior (a locally-persisted
  "pending verification" flag via `AuthProvider`, not a session check), which
  correctly satisfies the *intent* of the requirement (user is gated out of
  the app) but not its literal wording. **Recommend correcting
  `requirements.md`'s AC text**, not the code — the code is right, the spec
  sentence about session state was a wrong assumption baked in before
  implementation surfaced the truth.
- Resend disabled 60s after each send — **PASS**
- Deep link auto-detects verification, proceeds automatically when app is
  open — **PASS** at the unit level (`useAuthDeepLink` + `parseAuthCallbackUrl`
  are tested); never exercised end-to-end against a live Supabase project
  since none exists yet.
- **Manual "I've verified — continue" fallback for a different device — FAIL.**
  This is a hard architectural limit, not a bug to fix: with only the
  Supabase anon key and no session, the client has no way to ask "has this
  email been verified elsewhere?" The button can only re-check local session
  state, which does nothing for a genuinely different device. As implemented,
  it shows a "still waiting" message rather than silently pretending to work.
  Closing this gap for real would require either a custom backend
  endpoint (service-role key, server-side only) or falling back to
  re-authentication with a password — which is explicitly out of scope for
  1.1 (that's Sign In, Feature 1.2). **Recommend the product owner decide:
  accept this documented limitation, or pull a minimal re-auth path into
  scope.**
- Close/reopen app before verifying returns to "Check your email" — **PASS**
  (pending-email flag persisted in SecureStore, reloaded on launch)

## Non-goals — confirmed not built
Sign In/login, password reset, MFA, email/password change, guest mode,
profile setup — none implemented, correctly out of scope.

## Bug found and fixed during QA
The Obsidian theme's display typeface (`Fraunces`) was referenced by name in
both screens but never actually loaded into the app — `expo-font` had no
`useFonts` call anywhere, so headlines would have silently fallen back to the
system font with no visible error. Fixed by installing
`@expo-google-fonts/fraunces`, loading `Fraunces_600SemiBold` in the root
layout (gating render until it's ready), and pointing
`ObsidianTheme.font.display` at the real loaded font-family name.

## Prerequisites still external to this repo (not code gaps)
- Supabase project (URL + anon key) with "Confirm email" enabled
- Google Cloud OAuth client (iOS/Android/Web) — user confirmed this is
  deferred to later
- Apple Developer Program + "Sign In with Apple" capability — user confirmed
  already set up
- EAS release keystore SHA-1 registered with the Android Google OAuth client
  before a production build (see `design.md` Deployment section)

None of these block the code from being correct; they block *exercising* it
end-to-end.

## Out of scope (pre-existing, unrelated to this feature)
- `src/hooks/use-color-scheme.web.ts:11` — same `set-state-in-effect` lint
  rule this feature's code was fixed for, but in code this feature didn't
  touch.
- `src/components/animated-icon.web.tsx` and `src/constants/theme.ts` —
  pre-existing missing CSS-module type declarations, unrelated to auth.
