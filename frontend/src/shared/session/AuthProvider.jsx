/*
 * Viva: Owns sign-in, sign-out and the shared session state used by the app.
 * The token persists in local storage. On reload the provider asks Django for the current user and role, and clears the token if Django rejects it.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "../api/client.js";
import { AuthContext } from "./useAuth.js";

const tokenKey = "printq.token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey));
  const currentToken = useRef(token);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [sessionError, setSessionError] = useState(null);
  const refreshRequest = useRef(null);

  function endRefresh() {
    refreshRequest.current?.abort();
    refreshRequest.current = null;
  }

  const clearSession = useCallback((rejectedToken) => {
    if (currentToken.current !== rejectedToken) return;
    endRefresh();
    localStorage.removeItem(tokenKey);
    currentToken.current = null;
    setToken(null);
    setUser(null);
    setSessionError(null);
    setLoading(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const savedToken = currentToken.current;
    if (!savedToken) return;
    endRefresh();
    const controller = new AbortController();
    refreshRequest.current = controller;
    setLoading(true);
    setSessionError(null);
    try {
      const account = await apiRequest("/auth/me/", {
        token: savedToken,
        signal: controller.signal,
        onUnauthorized: clearSession,
      });
      if (!controller.signal.aborted) setUser(account);
    } catch (error) {
      if (!controller.signal.aborted) setSessionError(error);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
    return endRefresh;
  }, [refreshUser]);

  async function login(credentials, signal) {
    const session = await apiRequest("/auth/login/", { method: "POST", body: credentials, signal });
    if (signal?.aborted) return;
    endRefresh();
    localStorage.setItem(tokenKey, session.token);
    currentToken.current = session.token;
    setToken(session.token);
    setUser(session.user);
    setSessionError(null);
    setLoading(false);
    return session.user;
  }

  async function logout(signal) {
    const savedToken = currentToken.current;
    if (!savedToken) return;
    try {
      await apiRequest("/auth/logout/", {
        method: "POST",
        token: savedToken,
        signal,
        onUnauthorized: clearSession,
      });
    } catch (error) {
      if (error.status !== 401) throw error;
    }
    clearSession(savedToken);
  }

  const request = useCallback((path, options) => {
    return apiRequest(path, { ...options, token: currentToken.current, onUnauthorized: clearSession });
  }, [clearSession]);

  const value = {
    user, token, loading, sessionError, login, logout, refreshUser, request,
    forgetSession: () => clearSession(currentToken.current),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
