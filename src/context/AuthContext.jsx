import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

function decodeToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(payload)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    );
    const data = JSON.parse(json);
    if (data.exp && data.exp * 1000 < Date.now()) return null;
    return { userId: data.userId, role: data.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStore.get());
  const [profile, setProfile] = useState(null);

  const user = useMemo(() => (token ? decodeToken(token) : null), [token]);

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setProfile(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    tokenStore.set(data.token);
    setToken(data.token);
    return data.role;
  }, []);

  // Drop expired/invalid tokens
  useEffect(() => {
    if (token && !user) logout();
  }, [token, user, logout]);

  // Backend returned 401 on a protected call
  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  // Load display name
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api.profile().then((p) => !cancelled && setProfile(p)).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  const value = useMemo(
    () => ({ user, profile, setProfile, login, logout }),
    [user, profile, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const homePathFor = (role) => (role === 'EDITOR' ? '/editor' : '/viewer');
