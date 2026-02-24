import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'dark' | 'light' | 'gold';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: 'dark', // padrão
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'theme-storage', // nome no localStorage
    }
  )
);