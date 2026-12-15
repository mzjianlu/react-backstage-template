import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface TokenState {
  token: string
  refreshToken: string
  setToken: (token: string, refreshToken: string) => void
  clearToken: () => void
}

export const useTokenStore = create<TokenState>()(
  persist(
    (set) => ({
      token: '',
      refreshToken: '',
      setToken: (token, refreshToken) => set({ token, refreshToken }),
      clearToken: () => set({ token: '', refreshToken: '' }),
    }),
    {
      name: 'token',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
      }),
    },
  ),
)
