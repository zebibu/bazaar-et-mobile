// ─────────────────────────────────────────────────────────────────────────────
// Bazaar Mobile — AppContext
// Mirrors the web AppContext: real API auth, local cart, API-synced favorites.
// ─────────────────────────────────────────────────────────────────────────────
import React, {
  createContext, useContext, useState,
  useCallback, useEffect, ReactNode,
} from 'react';
import {
  authApi, favoritesApi, profileApi,
  type MarketplaceAccountType, type User, type ProductListItem,
} from '../services/api';
import { findMockUserByEmail, upsertMockUser } from '../../DATA/mockData';
import { tokenStore } from '../utils/storage';
import { supabase } from '../lib/supabase';

const FORCE_MOCK_DATA = process.env.EXPO_PUBLIC_USE_MOCK_DATA === 'true';
const USE_SUPABASE_AUTH =
  !FORCE_MOCK_DATA
  && !!process.env.EXPO_PUBLIC_SUPABASE_URL
  && !!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const USE_MOCK_AUTH =
  FORCE_MOCK_DATA
  || (
    typeof __DEV__ !== 'undefined'
    && __DEV__
    && !process.env.EXPO_PUBLIC_API_URL
    && !USE_SUPABASE_AUTH
  );
const MOCK_PASSWORD = 'demo123';

function makeMockToken(email: string) {
  return `mock:${email.toLowerCase()}`;
}

function getMockUserFromToken(token: string | null): User | null {
  if (!token?.startsWith('mock:')) return null;
  const email = token.slice(5).toLowerCase();
  return findMockUserByEmail(email);
}

// ── Cart item ─────────────────────────────────────────────────────────────────
export interface CartItem {
  productId: string;
  product:   ProductListItem;
  quantity:  number;
}

// ── Context shape ─────────────────────────────────────────────────────────────
interface AppContextType {
  // Auth
  user:          User | null;
  isLoggedIn:    boolean;
  isAuthLoading: boolean;
  login:    (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  socialLogin: (provider: 'google' | 'apple' | 'facebook') => Promise<{ success: boolean; message: string }>;
  sendPhoneOtp: (phone: string, shouldCreateUser?: boolean) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (payload: { phone?: string; email?: string; token: string; type: 'sms' | 'email' | 'recovery' }) => Promise<{ success: boolean; message: string }>;
  updatePassword: (password: string) => Promise<{ success: boolean; message: string }>;
  logout:   () => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<{ success: boolean; message: string }>;
  refreshCurrentUser: () => Promise<User | null>;
  updateProfile: (data: {
    name?: string;
    email?: string;
    phone?: string;
    avatarUri?: string | null;
    shopName?: string;
    shopPhone?: string;
    shopRegion?: string;
    shopCity?: string;
    shopSubcity?: string;
    shopArea?: string;
    shopLandmark?: string;
    shopStreet?: string;
    shopPostalCode?: string;
    shopLat?: number | null;
    shopLng?: number | null;
    accountType?: MarketplaceAccountType;
  }) => Promise<{ success: boolean; message: string; user?: User }>;

  // Cart (client-side)
  cart:           CartItem[];
  cartCount:      number;
  cartTotal:      number;
  addToCart:      (product: ProductListItem, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart:      () => void;

  // Favorites (API-synced)
  favorites:      string[];
  toggleFavorite: (productId: string) => void;
  isFavorite:     (productId: string) => boolean;

  // Notification
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;
  showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user,          setUser]          = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [cart,          setCart]          = useState<CartItem[]>([]);
  const [favorites,     setFavorites]     = useState<string[]>([]);
  const [notification,  setNotification]  = useState<AppContextType['notification']>(null);

  // ── Notification ────────────────────────────────────────────────────────────
  const showNotification = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  // ── Load favorites ──────────────────────────────────────────────────────────
  const loadFavorites = useCallback(async () => {
    try {
      const res = await favoritesApi.list();
      if (res.success && Array.isArray(res.data)) {
        setFavorites(res.data.map((f: any) => f.productId as string));
        return;
      }
      setFavorites([]);
    } catch { /* non-critical */ }
  }, []);

  const refreshCurrentUser = useCallback(async (): Promise<User | null> => {
    try {
      const me = await authApi.me();
      if (me.success && me.data) {
        setUser(me.data);
        return me.data;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  // ── Restore session on mount ────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        if (USE_SUPABASE_AUTH) {
          const { data, error } = await supabase.auth.getSession();
          if (error || !data.session) {
            setUser(null);
            setFavorites([]);
            setCart([]);
            return;
          }

          await tokenStore.saveTokens(data.session.access_token, data.session.refresh_token);
          const me = await authApi.me();
          if (me.success && me.data) {
            setUser(me.data);
            await loadFavorites();
          } else {
            await tokenStore.clearTokens();
            setUser(null);
            setFavorites([]);
          }
          return;
        }

        const token = await tokenStore.getAccessToken();
        if (!token) {
          setUser(null);
          setFavorites([]);
          setCart([]);
          return;
        }

        if (USE_MOCK_AUTH) {
          const mockUser = getMockUserFromToken(token);
          if (mockUser) {
            setUser(mockUser);
            await loadFavorites();
          } else {
            await tokenStore.clearTokens();
            setUser(null);
            setFavorites([]);
          }
          return;
        }

        const me = await authApi.me();
        if (me.success && me.data) {
          setUser(me.data);
          await loadFavorites();
          return;
        }

        const refreshToken = await tokenStore.getRefreshToken();
        if (refreshToken) {
          const refreshed = await authApi.refresh(refreshToken);
          const nextAccessToken = refreshed.success ? refreshed.data?.accessToken : null;
          if (nextAccessToken) {
            await tokenStore.saveTokens(nextAccessToken, refreshToken);
            const retryMe = await authApi.me();
            if (retryMe.success && retryMe.data) {
              setUser(retryMe.data);
              await loadFavorites();
              return;
            }
          }
        }

        await tokenStore.clearTokens();
        setUser(null);
        setFavorites([]);
        setCart([]);
      } finally {
        setIsAuthLoading(false);
      }
    })();
  }, [loadFavorites]);

  useEffect(() => {
    if (!USE_SUPABASE_AUTH) return undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        setFavorites([]);
        return;
      }

      await tokenStore.saveTokens(session.access_token, session.refresh_token);
      const me = await authApi.me();
      if (me.success && me.data) {
        setUser(me.data);
        await loadFavorites();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadFavorites]);

  // ── Login ───────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (USE_MOCK_AUTH) {
      const mockUser = findMockUserByEmail(normalizedEmail);
      if (!mockUser || password !== MOCK_PASSWORD) {
        return { success: false, message: 'Use a demo account and password demo123.' };
      }
      const token = makeMockToken(normalizedEmail);
      await tokenStore.saveTokens(token, token);
      setUser(mockUser);
      showNotification(`Welcome back, ${mockUser.name.split(' ')[0]}!`, 'success');
      return { success: true, message: 'Logged in' };
    }
    try {
      const res = await authApi.login(normalizedEmail, password);
      if (!res.success || !res.data) {
        const msg = typeof res.error === 'string' ? res.error : 'Invalid email or password';
        return { success: false, message: msg };
      }
      const { user: apiUser, accessToken, refreshToken } = res.data;
      if (accessToken && refreshToken) {
        await tokenStore.saveTokens(accessToken, refreshToken);
      }
      setUser(apiUser);
      showNotification(`Welcome back, ${apiUser.name.split(' ')[0]}!`, 'success');
      await loadFavorites();
      return { success: true, message: 'Logged in' };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Login failed. Please try again.' };
    }
  }, [showNotification, loadFavorites]);

  const socialLogin = useCallback(async (
    provider: 'google' | 'apple' | 'facebook',
  ): Promise<{ success: boolean; message: string }> => {
    if (USE_MOCK_AUTH) {
      return { success: false, message: 'Social login is disabled in mock mode.' };
    }
    try {
      const res = await authApi.socialLogin(provider);
      if (!res.success || !res.data) {
        const msg = typeof res.error === 'string' ? res.error : 'Social login failed';
        return { success: false, message: msg };
      }
      const accessToken = (res.data as any).accessToken;
      const refreshToken = (res.data as any).refreshToken;
      if (accessToken && refreshToken) {
        await tokenStore.saveTokens(accessToken, refreshToken);
      }
      setUser(res.data.user);
      showNotification(`Welcome, ${res.data.user.name.split(' ')[0]}!`, 'success');
      await loadFavorites();
      return { success: true, message: 'Logged in' };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Social login failed.' };
    }
  }, [showNotification, loadFavorites]);

  const sendPhoneOtp = useCallback(async (
    phone: string,
    shouldCreateUser = false,
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authApi.sendPhoneOtp(phone, shouldCreateUser);
      if (!res.success) {
        const msg = typeof res.error === 'string' ? res.error : 'Could not send the verification code.';
        return { success: false, message: msg };
      }
      return { success: true, message: 'Code sent' };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Could not send the verification code.' };
    }
  }, []);

  const verifyOtp = useCallback(async (
    payload: { phone?: string; email?: string; token: string; type: 'sms' | 'email' | 'recovery' },
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authApi.verifyOtp(payload);
      if (!res.success || !res.data) {
        const msg = typeof res.error === 'string' ? res.error : 'Invalid verification code.';
        return { success: false, message: msg };
      }

      if (res.data.accessToken && res.data.refreshToken) {
        await tokenStore.saveTokens(res.data.accessToken, res.data.refreshToken);
      }

      if (res.data.user) {
        setUser(res.data.user);
        await loadFavorites();
      }

      return { success: true, message: 'Verified' };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Invalid verification code.' };
    }
  }, [loadFavorites]);

  const updatePassword = useCallback(async (
    password: string,
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await authApi.updatePassword(password);
      if (!res.success) {
        const msg = typeof res.error === 'string' ? res.error : 'Could not update password.';
        return { success: false, message: msg };
      }

      if (res.data?.user) {
        setUser(res.data.user);
      }

      return { success: true, message: 'Password updated' };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Could not update password.' };
    }
  }, []);

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    if (USE_MOCK_AUTH) {
      await tokenStore.clearTokens();
      setUser(null);
      setCart([]);
      setFavorites([]);
      showNotification('You have been signed out.', 'info');
      return;
    }
    const rt = await tokenStore.getRefreshToken();
    try { if (rt) await authApi.logout(rt); } catch { /* best-effort */ }
    if (USE_SUPABASE_AUTH) {
      try { await supabase.auth.signOut(); } catch { /* best-effort */ }
    }
    await tokenStore.clearTokens();
    setUser(null);
    setCart([]);
    setFavorites([]);
    showNotification('You have been signed out.', 'info');
  }, [showNotification]);

  // ── Register ────────────────────────────────────────────────────────────────
  const register = useCallback(async (
    data: { name: string; email: string; password: string; phone?: string },
  ): Promise<{ success: boolean; message: string }> => {
    const normalizedEmail = data.email.trim().toLowerCase();
    if (USE_MOCK_AUTH) {
      const mockUser: User = {
        id: `mock-user-${Date.now()}`,
        name: data.name,
        email: normalizedEmail,
        role: 'CUSTOMER',
        isVerified: true,
        accountType: 'personal',
        phone: data.phone?.trim() || undefined,
        ratingAverage: 5,
        totalSales: 0,
        verificationStatus: 'PENDING',
      };
      upsertMockUser({ ...mockUser, isActive: true });
      const token = makeMockToken(normalizedEmail);
      await tokenStore.saveTokens(token, token);
      setUser(mockUser);
      showNotification(`Welcome, ${mockUser.name.split(' ')[0]}!`, 'success');
      return { success: true, message: 'Account created' };
    }
    try {
      const res = await authApi.register({
        name: data.name,
        email: normalizedEmail,
        password: data.password,
        phone: data.phone?.trim() || undefined,
      });
      if (!res.success || !res.data) {
        const msg = typeof res.error === 'string' ? res.error : 'Registration failed';
        return { success: false, message: msg };
      }
      const { user: apiUser, accessToken, refreshToken } = res.data;
      if (accessToken && refreshToken) {
        await tokenStore.saveTokens(accessToken, refreshToken);
      }
      setUser(apiUser);
      showNotification(`Welcome, ${apiUser.name.split(' ')[0]}!`, 'success');
      return { success: true, message: 'Account created' };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Registration failed.' };
    }
  }, [showNotification]);

  // ── Cart ────────────────────────────────────────────────────────────────────
  const addToCart = useCallback((product: ProductListItem, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        showNotification('Cart updated', 'success');
        return prev.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i);
      }
      showNotification(`Added to cart`, 'success');
      return [...prev, { productId: product.id, product, quantity }];
    });
  }, [showNotification]);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
    showNotification('Removed from cart', 'info');
  }, [showNotification]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity < 1) return;
    setCart(prev => prev.map(i => i.productId === productId ? { ...i, quantity } : i));
  }, []);

  const updateProfile = useCallback(async (
    data: {
      name?: string;
      email?: string;
      phone?: string;
      avatarUri?: string | null;
      shopName?: string;
      shopPhone?: string;
      shopRegion?: string;
      shopCity?: string;
      shopSubcity?: string;
      shopArea?: string;
      shopLandmark?: string;
      shopStreet?: string;
      shopPostalCode?: string;
      shopLat?: number | null;
      shopLng?: number | null;
      accountType?: MarketplaceAccountType;
    },
  ): Promise<{ success: boolean; message: string; user?: User }> => {
    try {
      const res = await profileApi.updateSelf(data);
      if (!res.success || !res.data) {
        return {
          success: false,
          message: typeof res.error === 'string' ? res.error : 'Could not update profile.',
        };
      }

      setUser(res.data);
      return { success: true, message: 'Profile updated.', user: res.data };
    } catch (err: any) {
      return { success: false, message: err?.message ?? 'Could not update profile.' };
    }
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // ── Favorites (optimistic + API) ────────────────────────────────────────────
  const toggleFavorite = useCallback((productId: string) => {
    const isFav = favorites.includes(productId);
    setFavorites(prev => isFav ? prev.filter(id => id !== productId) : [...prev, productId]);
    showNotification(isFav ? 'Removed from wishlist' : 'Added to wishlist', isFav ? 'info' : 'success');
    if (USE_MOCK_AUTH) return;
    tokenStore.getAccessToken().then(token => {
      if (token) {
        favoritesApi.toggle(productId).catch(() => {
          setFavorites(prev => isFav ? [...prev, productId] : prev.filter(id => id !== productId));
          showNotification('Could not update wishlist', 'error');
        });
      }
    });
  }, [favorites, showNotification]);

  const isFavorite = useCallback((productId: string) => favorites.includes(productId), [favorites]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + Number(i.product.price) * i.quantity, 0);

  return (
    <AppContext.Provider value={{
      user, isLoggedIn: !!user, isAuthLoading,
      login, socialLogin, sendPhoneOtp, verifyOtp, updatePassword, logout, register, refreshCurrentUser, updateProfile,
      cart, cartCount, cartTotal,
      addToCart, removeFromCart, updateQuantity, clearCart,
      favorites, toggleFavorite, isFavorite,
      notification, showNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
