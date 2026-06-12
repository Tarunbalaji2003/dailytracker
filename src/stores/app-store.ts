import { create } from 'zustand'

interface AppState {
  darkMode: boolean
  toggleDarkMode: () => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  darkMode: true,
  toggleDarkMode: () =>
    set((s) => {
      const next = !s.darkMode
      document.documentElement.classList.toggle('dark', next)
      return { darkMode: next }
    }),
  searchOpen: false,
  setSearchOpen: (open) => set({ searchOpen: open }),
}))
