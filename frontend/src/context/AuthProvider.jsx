// Holds the logged-in user for the whole app and exposes signup / login / logout.
// Signup only creates the account: the user then logs in on the login page.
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
  // If the server rejects the token (expired, or the user no longer exists) it is removed.
  // If the server cannot be reached, the token is kept so a later refresh can log back in.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi
      .getMe()
      .then(setUser)
      .catch((error) => {
        if (error.response) tokenStorage.clear();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = useCallback(({ user: newUser, token }) => {
    tokenStorage.set(token);
    setUser(newUser);
  }, []);

  const login = useCallback(async (credentials) => saveSession(await authApi.login(credentials)), [saveSession]);

  // The signup response also contains a token, but it is ignored on purpose: no auto-login.
  const signup = useCallback(async (details) => {
    await authApi.signup(details);
  }, []);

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
