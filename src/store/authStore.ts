import { create } from 'zustand';

import { MOCK_USERS } from '../mocks/mockData';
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
    await new Promise((r) => setTimeout(r, 1000));

    const found = MOCK_USERS.find((u) => u.email === email && password === 'demo123');

    if (found) {
      set({
        user: found,
        token: 'mock-jwt-token-' + found.id,
        isLoading: false,
      });
      return true;
    }

    set({
      isLoading: false,
      error: 'Courriel ou mot de passe invalide.',
    });
    return false;
  },

  logout: () => set({ user: null, token: null }),
  clearError: () => set({ error: null }),
}));
