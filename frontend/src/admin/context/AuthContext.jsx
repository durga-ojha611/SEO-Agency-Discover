import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { adminApi } from '../../services/api';

const AuthContext = createContext({
  admin: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  refreshSession: async () => {},
});

export function AdminAuthProvider({ children }) {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const [admin, setAdmin] = useState(null);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(isAdminRoute);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const me = await adminApi.me();
      setAdmin(me);
    } catch {
      setAdmin(null);
    } finally {
      setChecked(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only check admin session when visiting /admin routes so public pages load faster
    if (isAdminRoute && !checked) {
      checkSession();
    }
  }, [isAdminRoute, checked, checkSession]);

  const login = async (credentials) => {
    const me = await adminApi.login(credentials);
    setAdmin(me);
    setChecked(true);
    return me;
  };

  const logout = async () => {
    await adminApi.logout().catch(() => {});
    setAdmin(null);
    setChecked(true);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading: loading || (isAdminRoute && !checked),
        login,
        logout,
        refreshSession: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AuthContext);
}
