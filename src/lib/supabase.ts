import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const isServerRender = typeof window === 'undefined';
const hasSupabaseEnv = !!supabaseUrl && !!supabaseAnonKey;

const serverSafeStorage = {
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
};

function createDisabledSupabaseClient() {
  const fail = () => {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, or enable EXPO_PUBLIC_USE_MOCK_DATA=true.',
    );
  };

  return new Proxy({}, {
    get() {
      return new Proxy(fail, {
        get() {
          return fail;
        },
        apply() {
          return fail();
        },
      });
    },
  });
}

export const supabase = hasSupabaseEnv
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: isServerRender ? serverSafeStorage : AsyncStorage,
        persistSession: !isServerRender,
        autoRefreshToken: !isServerRender,
        detectSessionInUrl: false,
      },
    })
  : createDisabledSupabaseClient();
