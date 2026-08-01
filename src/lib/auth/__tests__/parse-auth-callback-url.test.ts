import { parseAuthCallbackUrl } from '../parse-auth-callback-url';

describe('parseAuthCallbackUrl', () => {
  test('parses a PKCE-style callback with a code query param', () => {
    const result = parseAuthCallbackUrl('contact-tap://verify-callback?code=abc123');

    expect(result).toEqual({ type: 'code', code: 'abc123' });
  });

  test('parses an implicit-flow callback with tokens in the fragment', () => {
    const result = parseAuthCallbackUrl(
      'contact-tap://verify-callback#access_token=at123&refresh_token=rt456&type=signup'
    );

    expect(result).toEqual({
      type: 'tokens',
      accessToken: 'at123',
      refreshToken: 'rt456',
    });
  });

  test('returns null for a URL with neither a code nor tokens', () => {
    expect(parseAuthCallbackUrl('contact-tap://verify-callback')).toBeNull();
  });

  test('returns null for an unrelated deep link', () => {
    expect(parseAuthCallbackUrl('contact-tap://some-other-screen')).toBeNull();
  });

  test('returns null for a malformed URL', () => {
    expect(parseAuthCallbackUrl('not a url')).toBeNull();
  });
});
