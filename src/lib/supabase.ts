import { createClient, type SupabaseClient, type SupportedStorage } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

const secureStoreAdapter: SupportedStorage = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

export interface CreateSupabaseClientOptions {
  url?: string;
  anonKey?: string;
  storage?: SupportedStorage;
}

export function createSupabaseClient(options: CreateSupabaseClientOptions = {}): SupabaseClient {
  const url = options.url ?? process.env.EXPO_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error('Missing Supabase configuration: set EXPO_PUBLIC_SUPABASE_URL.');
  }

  const anonKey = options.anonKey ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!anonKey) {
    throw new Error('Missing Supabase configuration: set EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  }

  return createClient(url, anonKey, {
    auth: {
      storage: options.storage ?? secureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

export function isSupabaseConfigured(options: { url?: string; anonKey?: string } = {}): boolean {
  const url = options.url ?? process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = options.anonKey ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey);
}

let cachedClient: SupabaseClient | undefined;

export function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createSupabaseClient();
  }
  return cachedClient;
}
