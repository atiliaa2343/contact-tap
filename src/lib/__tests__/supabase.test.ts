import { createClient } from '@supabase/supabase-js';
import { createSupabaseClient, isSupabaseConfigured } from '../supabase';

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({ mockClient: true })),
}));

const mockedCreateClient = createClient as jest.Mock;

describe('createSupabaseClient', () => {
  beforeEach(() => {
    mockedCreateClient.mockClear();
  });

  test('throws a clear error when the URL is missing', () => {
    expect(() =>
      createSupabaseClient({ url: undefined, anonKey: 'anon-key' })
    ).toThrow(/EXPO_PUBLIC_SUPABASE_URL/);
  });

  test('throws a clear error when the anon key is missing', () => {
    expect(() =>
      createSupabaseClient({ url: 'https://example.supabase.co', anonKey: undefined })
    ).toThrow(/EXPO_PUBLIC_SUPABASE_ANON_KEY/);
  });

  test('passes url and anon key through to the Supabase client', () => {
    createSupabaseClient({ url: 'https://example.supabase.co', anonKey: 'anon-key' });

    expect(mockedCreateClient).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'anon-key',
      expect.any(Object)
    );
  });

  test('uses the provided storage adapter instead of the default', () => {
    const customStorage = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
    };

    createSupabaseClient({
      url: 'https://example.supabase.co',
      anonKey: 'anon-key',
      storage: customStorage,
    });

    const [, , options] = mockedCreateClient.mock.calls[0];
    expect(options.auth.storage).toBe(customStorage);
  });
});

describe('isSupabaseConfigured', () => {
  test('is false when the URL is missing', () => {
    expect(isSupabaseConfigured({ url: undefined, anonKey: 'anon-key' })).toBe(false);
  });

  test('is false when the anon key is missing', () => {
    expect(isSupabaseConfigured({ url: 'https://example.supabase.co', anonKey: undefined })).toBe(
      false
    );
  });

  test('is true when both are present', () => {
    expect(
      isSupabaseConfigured({ url: 'https://example.supabase.co', anonKey: 'anon-key' })
    ).toBe(true);
  });
});
