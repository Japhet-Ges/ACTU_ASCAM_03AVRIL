import { create } from 'zustand';

import { apiLogin } from '../services/api.service';
import { setToken } from './tokenStore';
import type { User, UserRole } from '../types/user';

export type { User, UserRole };

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiLogin(email, password);
      // Le backend renvoie { accessToken, user }
      setToken(data.accessToken ?? null);
      set({ user: data.user, token: data.accessToken, isLoading: false });
      return true;
    } catch (e: any) {
      setToken(null);
      set({ isLoading: false, error: e?.message ?? 'Connexion impossible.' });
      return false;
    }
  },

  logout: () => {
    setToken(null);
    set({ user: null, token: null });
  },
  clearError: () => set({ error: null }),
}));
