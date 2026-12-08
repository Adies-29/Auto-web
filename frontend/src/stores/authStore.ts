import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Admin = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type AuthState = {
  accessToken: string | null;
  admin: Admin | null;
  setAuth: (token: string, admin: Admin) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      admin: null,
      setAuth: (token, admin) => set({ accessToken: token, admin }),
      logout: () => set({ accessToken: null, admin: null }),
    }),
    {
      name: 'auth-storage', // Nama key di localStorage
    }
  )
);