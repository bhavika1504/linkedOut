import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('linkedout_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('linkedout_token')));

  useEffect(() => {
    const token = localStorage.getItem('linkedout_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .getMe()
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('linkedout_user', JSON.stringify(res.data));
      })
      .catch((err) => {
        if (err.status === 401 || err.status === 403) {
          localStorage.removeItem('linkedout_token');
          localStorage.removeItem('linkedout_user');
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const persistAuth = (authData) => {
    const { token, ...userData } = authData;
    localStorage.setItem('linkedout_token', token);
    localStorage.setItem('linkedout_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    return persistAuth(res.data);
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    return persistAuth(res.data);
  };

  const demoLogin = async (role = 'student') => {
    const res = await api.demoLogin(role);
    return persistAuth(res.data);
  };

  const logout = () => {
    localStorage.removeItem('linkedout_token');
    localStorage.removeItem('linkedout_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
