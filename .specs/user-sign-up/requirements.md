# Requirements — Feature 1.1: User Sign Up

## Context

Contact Tap has no accounts yet. This feature introduces the first way a person gets
into the app: creating an account, by one of three methods, with the email/password
path gated on verifying ownership of the email address.

## User Stories & Acceptance Criteria

### 1. Create account — email & password

- As a new user, I can create an account with an email and password.
- AC:
  - Given a valid email and a password of at least 8 characters with at least one
    letter and one digit, submitting the form creates an account and moves me to
    the "verify your email" state.
  - Given an email already registered, submitting shows an inline error ("An
    account with this email already exists.").
  - Given a password that fails the strength rule, submission is blocked
    client-side with a specific inline message before any network call.
  - Given a malformed email, submission is blocked client-side.
  - While the request is in flight, the submit control shows a loading state and
    cannot be pressed twice.
  - On a network/server error, an inline, retry-able error is shown and the
    entered email and password are retained (no re-typing required).

### 2. Apple Sign In

- As a new user on iOS, I can create an account with my Apple ID in one step.
- AC:
  - Tapping "Sign in with Apple" opens the native Apple authentication sheet.
  - On success with an Apple ID not seen before, an account is created and the
    user is signed in immediately — no separate email-verification step, since
    Apple has already verified the address (or supplied a private relay).
  - If the user chooses "Hide My Email," the private relay address is stored and
    used for all account communication.
  - On user cancellation, the user returns to the sign-up screen with no error
    shown — cancellation is not a failure state.
  - The button is shown only on iOS.
  - Apple Sign In must be offered because Google Sign In is also offered (App
    Store Review Guideline 4.8) — this is a hard compliance constraint, not a
    product preference.

### 3. Google Sign In

- As a new user, I can create an account with my Google account in one step.
- AC:
  - Tapping "Continue with Google" starts the Google OAuth flow (native on
    iOS/Android, redirect-based on web).
  - On success with a Google account not seen before, an account is created and
    the user is signed in immediately, treated as verified (Google already
    verifies the address).
  - On cancellation/denial, the user returns to the sign-up screen with no error
    shown.
  - Available on iOS, Android, and web.

### 4. Verify email (email/password path only)

- As a user who signed up with email/password, I must verify my email before
  using the rest of the app, so every account maps to a reachable address.
- AC:
  - A verification email is sent automatically immediately after email/password
    sign-up, and the user lands on a "Check your email" screen.
  - The user cannot proceed past this screen into the app until the email is
    verified. (Correction from QA: Supabase's default "Confirm email" flow
    issues no session at all until the link is clicked — not a session with
    an unconfirmed email. The gate is implemented via a locally-persisted
    "pending verification" flag, not session state. See `design.md` and
    `qa-report.md`.)
  - The screen offers "Resend email," disabled for 60 seconds after each send.
  - Tapping the verification link deep-links back into the app; if the app is
    open (foreground or background), it detects the verified state and proceeds
    automatically without a manual step.
  - A manual "I've verified — continue" action is available as a fallback (e.g.
    the link was opened on a different device).
  - Closing and reopening the app before verifying returns the user to the
    "Check your email" screen — the gated state persists.

## Non-Goals (out of scope for 1.1)

- Sign In / returning-user login (Feature 1.2) — this feature only covers
  account creation.
- Password reset / forgot password.
- Multi-factor authentication.
- Changing email, password, or deleting the account after sign-up.
- Guest/anonymous mode.
- Profile content setup (name, socials, links) — a later onboarding feature; 1.1
  ends once the account exists and is verified (or immediately for Apple/Google).

## Constraints

- No backend exists in this repo yet — this feature includes choosing and wiring
  up an auth backend (see `design.md`).
- No test runner is installed yet; per `.claude/rules/coding-standards.md`,
  changes need tests written first (TDD), so adding one is part of this
  feature's implementation, not a separate task.
- Must comply with App Store Review Guideline 4.8 (Apple Sign In required
  alongside any third-party login, on iOS).
- Native Apple/Google Sign In require a custom dev client, not Expo Go — see
  `design.md` risks.

## Assumptions (explicit, since not specified by the request)

- Password policy: minimum 8 characters, at least one letter and one digit. No
  additional special-character requirement. Revisit if the product wants a
  stricter policy.
- "Verify email" applies only to the email/password path — Apple and Google
  accounts are treated as verified on creation.
- Target platforms: iOS and Android as primary; web is secondary (no Apple Sign
  In there; Google Sign In via OAuth redirect).
