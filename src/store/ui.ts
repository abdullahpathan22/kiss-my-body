import { create } from 'zustand'

interface UIState {
  searchOpen: boolean
  menuOpen: boolean
  setSearchOpen: (v: boolean) => void
  setMenuOpen: (v: boolean) => void
}

export const useUI = create<UIState>()((set) => ({
  searchOpen: false,
  menuOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
}))
