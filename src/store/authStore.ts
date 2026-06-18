import { create } from 'zustand';
import { api } from '../utils/api';
import type { User } from '../../shared/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  unreadCount: number;

  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, nickname: string) => Promise<void>;
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  setUser: (user: User) => void;
  setUnreadCount: (count: number) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  isAuthenticated: !!localStorage.getItem('token'),
  unreadCount: 0,

  login: async (username: string, password: string) => {
    set({ isLoading: true });
    try {
      const data = await api.post<{ user: User; token: string }>('/auth/login', { username, password });
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (username: string, password: string, nickname: string) => {
    set({ isLoading: true });
    try {
      const data = await api.post<{ user: User; token: string }>('/auth/register', {
        username,
        password,
        nickname,
      });
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  fetchCurrentUser: async () => {
    if (!get().token) return;
    try {
      const user = await api.get<User>('/auth/me');
      set({ user, isAuthenticated: true });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, token: null, isAuthenticated: false });
    }
  },

  setUser: (user: User) => {
    set({ user });
  },

  setUnreadCount: (count: number) => {
    set({ unreadCount: count });
  },
}));
