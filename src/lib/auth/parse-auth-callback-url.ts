export type AuthCallbackResult =
  | { type: 'code'; code: string }
  | { type: 'tokens'; accessToken: string; refreshToken: string };

export function parseAuthCallbackUrl(url: string): AuthCallbackResult | null {
  if (typeof url !== 'string' || !url.includes('verify-callback')) {
    return null;
  }

  const [, queryAndFragment] = url.split('verify-callback');
  if (!queryAndFragment) {
    return null;
  }

  const params = new URLSearchParams(queryAndFragment.replace(/^[?#]/, ''));

  const code = params.get('code');
  if (code) {
    return { type: 'code', code };
  }

  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (accessToken && refreshToken) {
    return { type: 'tokens', accessToken, refreshToken };
  }

  return null;
}
