import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (usernameOrEmail: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,

      login: (usernameOrEmail: string, password: string) => {
        const identifier = usernameOrEmail.trim().toLowerCase();
        const trimmedPassword = password.trim();

        // Acceptable demo admin credentials
        const validUsernames = ['admin', 'admin@ironfitness.com', 'owner', 'manager'];
        const validPasswords = ['admin123', 'admin', 'iron123', 'fitness123'];

        const isValidUser = validUsernames.includes(identifier);
        const isValidPass = validPasswords.includes(trimmedPassword);

        if (isValidUser && isValidPass) {
          const user: AuthUser = {
            id: 'usr_admin_1',
            name: identifier === 'owner' ? 'Gym Owner' : 'Gym Administrator',
            email: identifier.includes('@') ? identifier : 'admin@ironfitness.com',
            role: 'Head Administrator',
          };

          set({ isAuthenticated: true, user });
          return { success: true };
        }

        return {
          success: false,
          error: 'Invalid credentials. Use admin / admin123 or click "Demo Login".',
        };
      },

      logout: () => {
        set({ isAuthenticated: false, user: null });
      },
    }),
    {
      name: 'iron_fitness_auth',
    }
  )
);
