import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole =
  | 'admin'
  | 'portfolio_manager'
  | 'trader'
  | 'analyst'
  | 'compliance';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  setUser:  (user: AuthUser | null) => void;
  setToken: (token: string | null) => void;
  logout:   () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Pre-populated with a mock user so the app loads without a login flow
      user: {
        id:    'usr-001',
        name:  'Ngô Anh Dũng',
        email: 'anh.dung@pviam.com.vn',
        role:  'portfolio_manager',
      },
      token: 'mock-jwt-token-do-not-use-in-production',

      setUser:  (user)  => set({ user }),
      setToken: (token) => set({ token }),
      logout:   ()      => set({ user: null, token: null }),
    }),
    { name: 'auth-session' },
  ),
);
