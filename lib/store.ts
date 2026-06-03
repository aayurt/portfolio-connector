import { create } from "zustand";
import type { Tenant, User } from "./types";

interface AuthState {
  user: User | null
  token: string | null
  selectedTenant: Tenant | null
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setSelectedTenant: (tenant: Tenant | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  selectedTenant: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setSelectedTenant: (tenant) => set({ selectedTenant: tenant }),
  logout: () => set({ user: null, token: null, selectedTenant: null }),
}));
