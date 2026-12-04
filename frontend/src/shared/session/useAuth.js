/*
 * Viva: Defines the React context and hook through which components access the session.
 * Pages use this hook to ask the provider for the current user, sign-in actions or authenticated requests.
 */

import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}
