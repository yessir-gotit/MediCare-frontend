"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { clearStoredToken, getStoredToken, storeToken } from "@/lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Reload persistence: the stored token is revalidated against /auth/me.
  useEffect(() => {
    const stored = getStoredToken();
    if (!stored) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    apiRequest("/auth/me", { token: stored })
      .then((res) => {
        if (cancelled) return;
        setUser(res.user);
        setToken(stored);
      })
      .catch(() => {
        if (!cancelled) clearStoredToken();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setToken(null);
  }, []);

  // Any request that comes back 401 with a token ends the session.
  useEffect(() => {
    window.addEventListener("medicare:unauthorized", logout);
    return () => window.removeEventListener("medicare:unauthorized", logout);
  }, [logout]);

  const authenticate = useCallback((res) => {
    storeToken(res.token);
    setToken(res.token);
    setUser(res.user);
    // `created` is only present on a brand-new account, so callers can send
    // first-time users through the role picker instead of the dashboard.
    return { ...res.user, created: res.created === true };
  }, []);

  const login = useCallback(
    async (credentials) =>
      authenticate(await apiRequest("/auth/login", { method: "POST", body: credentials })),
    [authenticate]
  );

  const register = useCallback(
    async (details) =>
      authenticate(await apiRequest("/auth/register", { method: "POST", body: details })),
    [authenticate]
  );

  const googleLogin = useCallback(
    async (profile) =>
      authenticate(await apiRequest("/auth/google", { method: "POST", body: profile })),
    [authenticate]
  );

  const setRole = useCallback(
    async (details) => {
      const res = await apiRequest("/auth/role", {
        method: "PATCH",
        body: details,
        token: getStoredToken(),
      });
      storeToken(res.token ?? getStoredToken());
      setUser(res.user);
      return res.user;
    },
    []
  );

  const refresh = useCallback(async () => {
    const stored = getStoredToken();
    if (!stored) return null;
    const res = await apiRequest("/auth/me", { token: stored });
    setUser(res.user);
    return res.user;
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, googleLogin, setRole, logout, refresh }),
    [user, token, loading, login, register, googleLogin, setRole, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
