import { create } from "zustand";
import type { AuthUser } from "../types/auth.types";

// import type { AuthUser } from "../types/auth.types";

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

interface AuthState {
  user: AuthUser | null;

  status: AuthStatus;

  error: string | null;

  setUser: (user: AuthUser) => void;

  setLoading: () => void;

  clearAuth: () => void;

  setError: (message: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  status: "loading",

  error: null,

  setUser: (user) =>
    (set({
      user,
      status: "authenticated",
      error: null,
    }),
    (() => { try {
      const previousUserId = localStorage.getItem("queueless.activeBusinessUserId");
      if (previousUserId && previousUserId !== user.id) localStorage.removeItem("queueless.activeBusinessId");
      localStorage.setItem("queueless.activeBusinessUserId", user.id);
      localStorage.setItem("queueless.theme.lastUserId", user.id);
    } catch { /* Theme and workspace caches are optional. */ } })()),

  setLoading: () =>
    set({
      user: null,
      status: "loading",
      error: null,
    }),

  clearAuth: () =>
    (set({
      user: null,
      status: "unauthenticated",
      error: null,
    }),
    (() => { try {
      localStorage.removeItem("queueless.theme.lastUserId");
      localStorage.removeItem("queueless.activeBusinessId");
      localStorage.removeItem("queueless.activeBusinessUserId");
    } catch { /* Theme and workspace caches are optional. */ } })()),

  setError: (message) =>
    set({
      user: null,
      status: "error",
      error: message,
    }),
}));
