import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/** The current session: { user, checking, error, signup, login, logout }. */
export function useAuth() {
  return useContext(AuthContext);
}
