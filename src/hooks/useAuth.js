import { useState, useEffect, useCallback } from 'react';
import { authService, setLogoutCallback } from '../services/api';

export function useAuth() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState(null);

  const clearSession = useCallback(() => {
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  useEffect(() => {
    setLogoutCallback(clearSession);
    return () => setLogoutCallback(null);
  }, [clearSession]);

  useEffect(() => {
    authService.me()
      .then(data => {
        const userData = { id: data.id, email: data.email, name: data.name, role: data.role };
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      })
      .catch(() => {
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => setInitializing(false));
  }, []);

  const saveSession = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.login({ email, password });
      saveSession(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.register({ name, email, password });
      saveSession(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar usuario');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try { await authService.logout(); } catch { /* ignorar */ }
    clearSession();
  };

  return {
    user,
    isAuthenticated: Boolean(user),
    loading,
    initializing,
    error,
    login,
    register,
    logout,
    clearError: () => setError(null),
  };
}
