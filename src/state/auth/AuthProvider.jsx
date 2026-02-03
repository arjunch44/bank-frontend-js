import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authApi } from "@/api/auth";
import { normalizeApiError } from "@/api/normalizeApiError";
import { safeStorage } from "@/utils/safeStorage";

const AuthContext = createContext(null);

// PCI-friendly default: keep access token in-memory only.
const TOKEN_STORAGE_KEY = "bank.accessToken";
const PERSIST_TOGGLE_KEY = "bank.persistSession";

export function AuthProvider({ children }) {
  const [status, setStatus] = useState("loading"); // loading | ready
  const [accessToken, setAccessToken] = useState(null);
  const [persistSession, setPersistSession] = useState(() => safeStorage.getBool(PERSIST_TOGGLE_KEY, false));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (persistSession) {
      const token = safeStorage.getString(TOKEN_STORAGE_KEY, null);
      setAccessToken(token);
    } else {
      safeStorage.remove(TOKEN_STORAGE_KEY);
    }
    setStatus("ready");
  }, [persistSession]);

  const login = useCallback(async ({ email, password }) => {
    setError(null);
    const res = await authApi.login({ email, password });
    setAccessToken(res.access_token);
    if (persistSession) safeStorage.setString(TOKEN_STORAGE_KEY, res.access_token);
    return res;
  }, [persistSession]);

  const register = useCallback(async ({ email, password, full_name }) => {
    setError(null);
    return await authApi.register({ email, password, full_name });
  }, []);

  const logout = useCallback(() => {
    setError(null);
    setAccessToken(null);
    safeStorage.remove(TOKEN_STORAGE_KEY);
  }, []);

  const setPersist = useCallback((next) => {
    setPersistSession(Boolean(next));
    safeStorage.setBool(PERSIST_TOGGLE_KEY, Boolean(next));
  }, []);

  const value = useMemo(() => {
    return {
      status,
      error,
      isAuthenticated: Boolean(accessToken),
      accessToken,
      persistSession,
      setPersistSession: setPersist,
      login: async (payload) => {
        try {
          return await login(payload);
        } catch (e) {
          const n = normalizeApiError(e);
          setError(n.message);
          throw e;
        }
      },
      register: async (payload) => {
        try {
          return await register(payload);
        } catch (e) {
          const n = normalizeApiError(e);
          setError(n.message);
          throw e;
        }
      },
      logout
    };
  }, [accessToken, error, login, logout, persistSession, register, setPersist, status]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };

