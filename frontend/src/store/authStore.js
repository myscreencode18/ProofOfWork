import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (token, user) => set({ token, user, isAuthenticated: true }),
      setUser: (user) => set({ user }),
      logout: () => {
        localStorage.removeItem('proofwork-auth');
        set({ user: null, token: null, isAuthenticated: false });
      },
      updateUser: (updates) => set(state => ({
        user: state.user ? { ...state.user, ...updates } : null
      }))
    }),
    {
      name: 'proofwork-auth',
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated })
    }
  )
);

export default useAuthStore;
