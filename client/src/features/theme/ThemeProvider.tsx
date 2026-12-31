import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuthStore } from "../auth/stores/auth.store";
import { getThemePreference, saveThemePreference } from "./theme.service";
import type { ResolvedTheme, ThemePreference } from "./theme.types";

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  isSaving: boolean;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const GUEST_KEY = "queueless.theme.guest";
const userKey = (userId: string) => `queueless.theme.user.${userId}`;
const safeRead = (key: string): ThemePreference | null => {
  try {
    const value = localStorage.getItem(key);
    return value === "LIGHT" || value === "DARK" || value === "SYSTEM" ? value : null;
  } catch { return null; }
};
const safeWrite = (key: string, value: ThemePreference): void => {
  try { localStorage.setItem(key, value); } catch { /* Theme remains active for this session. */ }
};
const initialPreference = (): ThemePreference => {
  try {
    const lastUserId = localStorage.getItem("queueless.theme.lastUserId");
    if (lastUserId) {
      const saved = safeRead(userKey(lastUserId));
      if (saved) return saved;
    }
  } catch { /* Use the guest preference below. */ }
  return safeRead(GUEST_KEY) ?? "SYSTEM";
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference);
  const [systemIsDark, setSystemIsDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false);
  const [isSaving, setIsSaving] = useState(false);
  const sessionUserId = user?.id ?? null;
  const requestGeneration = useRef(0);
  const preferenceRevision = useRef(0);
  const pendingWrites = useRef(0);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());
  const resolvedTheme: ResolvedTheme = preference === "SYSTEM" ? (systemIsDark ? "dark" : "light") : preference.toLowerCase() as ResolvedTheme;

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemIsDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    if (!sessionUserId && authStatus === "loading") return;
    const key = sessionUserId ? userKey(sessionUserId) : GUEST_KEY;
    const cached = safeRead(key) ?? "SYSTEM";
    setPreferenceState(cached);
    if (!sessionUserId || authStatus !== "authenticated") return;
    const generation = ++requestGeneration.current;
    const initialRevision = preferenceRevision.current;
    void getThemePreference().then((remote) => {
      if (requestGeneration.current !== generation || preferenceRevision.current !== initialRevision || useAuthStore.getState().user?.id !== sessionUserId) return;
      setPreferenceState(remote);
      safeWrite(key, remote);
    }).catch(() => {
      // The cached theme remains usable while the preference service is unavailable.
    });
    const poll = window.setInterval(() => {
      if (document.visibilityState !== "visible" || pendingWrites.current > 0) return;
      const pollRevision = preferenceRevision.current;
      void getThemePreference().then((remote) => {
        if (requestGeneration.current !== generation || preferenceRevision.current !== pollRevision || pendingWrites.current > 0 || useAuthStore.getState().user?.id !== sessionUserId) return;
        setPreferenceState((current) => {
          if (current !== remote) safeWrite(key, remote);
          return remote;
        });
      }).catch(() => undefined);
    }, 60_000);
    return () => {
      requestGeneration.current += 1;
      window.clearInterval(poll);
    };
  }, [sessionUserId, authStatus]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      const relevantKey = sessionUserId ? userKey(sessionUserId) : GUEST_KEY;
      if (event.key !== relevantKey) return;
      const next = safeRead(relevantKey);
      if (next) setPreferenceState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [sessionUserId]);

  const setPreference = useCallback((next: ThemePreference) => {
    preferenceRevision.current += 1;
    const capturedUserId = useAuthStore.getState().user?.id ?? null;
    const key = capturedUserId ? userKey(capturedUserId) : GUEST_KEY;
    setPreferenceState(next);
    safeWrite(key, next);
    if (!capturedUserId) return;
    pendingWrites.current += 1;
    setIsSaving(true);
    writeQueue.current = writeQueue.current.then(async () => {
      if (useAuthStore.getState().user?.id !== capturedUserId) {
        pendingWrites.current = Math.max(0, pendingWrites.current - 1);
        return;
      }
      try {
        const saved = await saveThemePreference(next);
        if (useAuthStore.getState().user?.id === capturedUserId) safeWrite(key, saved);
      } catch {
        if (useAuthStore.getState().user?.id === capturedUserId) toast.error("Theme is applied, but could not be saved to your account.");
      } finally {
        pendingWrites.current = Math.max(0, pendingWrites.current - 1);
        if (useAuthStore.getState().user?.id === capturedUserId) setIsSaving(false);
      }
    });
  }, []);

  const value = useMemo(() => ({ preference, resolvedTheme, isSaving, setPreference }), [preference, resolvedTheme, isSaving, setPreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): ThemeContextValue => {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider.");
  return value;
};
