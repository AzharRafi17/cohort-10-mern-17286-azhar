// Holds the logged-in user for the whole app and exposes signup / login / logout.
import { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import AuthContext from './AuthContext';
import * as authApi from '../api/authApi';
import tokenStorage from '../api/tokenStorage';
import { setUnauthorizedHandler } from '../api/client';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If a token is saved we must ask the server who it belongs to before showing pages.
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // The Axios interceptor calls this when the server answers 401.
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
  }, [clearSession]);

  // Restore the session after a page refresh.
  // A bad/expired token gets a 401, and the interceptor clears it. Other failures
  // (e.g. server offline) keep the token so a later refresh can log the user back in.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi
      .getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = useCallback(({ user: newUser, token }) => {
    tokenStorage.set(token);
    setUser(newUser);
  }, []);

  const login = useCallback(async (credentials) => saveSession(await authApi.login(credentials)), [saveSession]);

  const signup = useCallback(async (details) => saveSession(await authApi.signup(details)), [saveSession]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the server call fails (e.g. token already expired), log out locally.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(() => ({ user, loading, login, signup, logout }), [user, loading, login, signup, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
