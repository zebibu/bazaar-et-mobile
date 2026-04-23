// ─── Secure Storage Helper ────────────────────────────────────────────────────
// Wraps expo-secure-store for JWT token persistence.
// Falls back to in-memory storage on web/simulator where SecureStore is unavailable.

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// In-memory fallback for web
const memStore: Record<string, string> = {};

export async function saveItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    memStore[key] = value;
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return memStore[key] ?? null;
  }
  return SecureStore.getItemAsync(key);
}

export async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    delete memStore[key];
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

// ── Token-specific helpers ─────────────────────────────────────────────────────
const ACCESS_KEY  = 'bzr_at';
const REFRESH_KEY = 'bzr_rt';
const LANGUAGE_KEY = 'bzr_lang';
const RECENT_SEARCHES_KEY = 'bzr_recent_searches';
const ACTIVITY_KEY_PREFIX = 'bzr_activity_';
const ADDRESSES_KEY_PREFIX = 'bzr_addresses_';
const SELLER_LOCATION_KEY_PREFIX = 'bzr_seller_location_';
const ACCOUNT_TYPE_KEY_PREFIX = 'bzr_account_type_';

export const tokenStore = {
  saveTokens: (at: string, rt: string) =>
    Promise.all([saveItem(ACCESS_KEY, at), saveItem(REFRESH_KEY, rt)]),

  getAccessToken:  () => getItem(ACCESS_KEY),
  getRefreshToken: () => getItem(REFRESH_KEY),

  clearTokens: () =>
    Promise.all([deleteItem(ACCESS_KEY), deleteItem(REFRESH_KEY)]),
};

export const preferenceStore = {
  saveLanguage: (lang: string) => saveItem(LANGUAGE_KEY, lang),
  getLanguage: () => getItem(LANGUAGE_KEY),
  clearLanguage: () => deleteItem(LANGUAGE_KEY),
  saveRecentSearches: (entries: string[]) => saveItem(RECENT_SEARCHES_KEY, JSON.stringify(entries.slice(0, 8))),
  getRecentSearches: async () => {
    const raw = await getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
    } catch {
      return [];
    }
  },
  clearRecentSearches: () => deleteItem(RECENT_SEARCHES_KEY),
};

export const activityStore = {
  saveForUser: (userId: string, entries: unknown[]) => saveItem(`${ACTIVITY_KEY_PREFIX}${userId}`, JSON.stringify(entries)),
  getForUser: async <T = unknown>(userId: string): Promise<T[]> => {
    const raw = await getItem(`${ACTIVITY_KEY_PREFIX}${userId}`);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed as T[] : [];
    } catch {
      return [];
    }
  },
  clearForUser: (userId: string) => deleteItem(`${ACTIVITY_KEY_PREFIX}${userId}`),
};

export const addressStore = {
  saveForUser: (userId: string, entries: unknown[]) => saveItem(`${ADDRESSES_KEY_PREFIX}${userId}`, JSON.stringify(entries)),
  getForUser: async <T = unknown>(userId: string): Promise<T[]> => {
    const raw = await getItem(`${ADDRESSES_KEY_PREFIX}${userId}`);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed as T[] : [];
    } catch {
      return [];
    }
  },
  clearForUser: (userId: string) => deleteItem(`${ADDRESSES_KEY_PREFIX}${userId}`),
};

export const sellerLocationStore = {
  saveForUser: (userId: string, entry: unknown) => saveItem(`${SELLER_LOCATION_KEY_PREFIX}${userId}`, JSON.stringify(entry)),
  getForUser: async <T = unknown>(userId: string): Promise<T | null> => {
    const raw = await getItem(`${SELLER_LOCATION_KEY_PREFIX}${userId}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  clearForUser: (userId: string) => deleteItem(`${SELLER_LOCATION_KEY_PREFIX}${userId}`),
};

export const accountTypeStore = {
  saveForUser: (userId: string, value: string) => saveItem(`${ACCOUNT_TYPE_KEY_PREFIX}${userId}`, value),
  getForUser: (userId: string) => getItem(`${ACCOUNT_TYPE_KEY_PREFIX}${userId}`),
  clearForUser: (userId: string) => deleteItem(`${ACCOUNT_TYPE_KEY_PREFIX}${userId}`),
};
