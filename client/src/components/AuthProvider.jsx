import { useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.js';
import { AuthContext } from './useAuth.js';

const UNAUTHENTICATED_STATUS = 401;

/** Loads the session once from /me and shares it with the app. */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    authApi
      .getMe()
      .then((me) => active && setUser(me))
      .catch((err) => {
        // A 401 just means "logged out"; anything else is a real error to show.
        if (active && err.status !== UNAUTHENTICATED_STATUS) {
          setError(err.message);
        }
      })
      .finally(() => active && setChecking(false));
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      checking,
      error,
      signup: async (credentials) => setUser(await authApi.signup(credentials)),
      login: async (credentials) => setUser(await authApi.login(credentials)),
      logout: async () => {
        await authApi.logout();
        setUser(null);
      },
    }),
    [user, checking, error],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
