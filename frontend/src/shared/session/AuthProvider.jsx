// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Keeps the logged in user and token, has login and logout.
// The token is saved in localStorage so the user stays logged in after a refresh.

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import { AuthContext } from "./useAuth.js";

const tokenKey = "printq.token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [sessionError, setSessionError] = useState(null);

  // forget the token, for logout or when Django says the token is not valid any more
  const clearSession = useCallback(() => {
    localStorage.removeItem(tokenKey);
    setToken(null);
    setUser(null);
    setSessionError(null);
    setLoading(false);
  }, []);

  const clearRejectedSession = useCallback((rejectedToken) => {
    if (localStorage.getItem(tokenKey) === rejectedToken) clearSession();
  }, [clearSession]);

  // after a page refresh, ask Django who the saved token belongs to
  const refreshUser = useCallback(async () => {
    const savedToken = localStorage.getItem(tokenKey);
    if (!savedToken) return;
    setLoading(true);
    setSessionError(null);
    try {
      const currentUser = await apiRequest("/auth/me/", { token: savedToken, onUnauthorized: clearRejectedSession });
      if (localStorage.getItem(tokenKey) === savedToken) setUser(currentUser);
    } catch (error) {
      if (error.status !== 401 && localStorage.getItem(tokenKey) === savedToken) setSessionError(error);
    }
    if (localStorage.getItem(tokenKey) === savedToken) setLoading(false);
  }, [clearRejectedSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  async function login(credentials) {
    const session = await apiRequest("/auth/login/", { method: "POST", body: credentials });
    localStorage.setItem(tokenKey, session.token);
    setToken(session.token);
    setUser(session.user);
    setSessionError(null);
    setLoading(false);
    return session.user;
  }

  async function logout() {
    try {
      await apiRequest("/auth/logout/", { method: "POST", token });
    } catch (error) {
      if (error.status !== 401) throw error; // token already gone is fine
    }
    clearSession();
  }

  // every page uses this to call the API with the logged in user's token
  const request = useCallback(
    (path, options) => apiRequest(path, { ...options, token, onUnauthorized: clearRejectedSession }),
    [token, clearRejectedSession],
  );

  const value = { user, token, loading, sessionError, login, logout, refreshUser, request, forgetSession: clearSession };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
