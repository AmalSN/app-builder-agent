import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { login, me, register, type User } from "../api/auth";

export const TASKERLITE_TOKEN = "TASKERLITE_TOKEN";

export type AuthState = {
  token: string | null;
  user: User | null;
  loading: boolean;
};

export type AuthContextValue = AuthState & {
  loginWithPassword(email: string, password: string): Promise<void>;
  registerWithPassword(email: string, password: string): Promise<void>;
  logout(): void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TASKERLITE_TOKEN);
  });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TASKERLITE_TOKEN);
    }
  }, []);

  // Avoid setting state from stale requests when token changes quickly
  const requestIdRef = useRef(0);

  useEffect(() => {
    let alive = true;
    const requestId = ++requestIdRef.current;

    async function loadMe() {
      // If no token, we are done.
      if (!token) {
        if (!alive) return;
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await me(token);
        if (!alive || requestId !== requestIdRef.current) return;
        setUser(res.user);
      } catch {
        if (!alive || requestId !== requestIdRef.current) return;
        // Invalid/expired token
        logout();
      } finally {
        if (!alive || requestId !== requestIdRef.current) return;
        setLoading(false);
      }
    }

    loadMe();
    return () => {
      alive = false;
    };
  }, [token, logout]);

  const loginWithPassword = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      const res = await login(email, password);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(TASKERLITE_TOKEN, res.accessToken);
      }
      setToken(res.accessToken);
      setUser(res.user);
      setLoading(false);
    },
    []
  );

  const registerWithPassword = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      const res = await register(email, password);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(TASKERLITE_TOKEN, res.accessToken);
      }
      setToken(res.accessToken);
      setUser(res.user);
      setLoading(false);
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      loading,
      loginWithPassword,
      registerWithPassword,
      logout,
    }),
    [token, user, loading, loginWithPassword, registerWithPassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
