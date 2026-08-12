import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('fintrack_user') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('fintrack_token') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        const currentUser = response.data.user;
        setUser(currentUser);
        localStorage.setItem('fintrack_user', JSON.stringify(currentUser));
      } catch (error) {
        localStorage.removeItem('fintrack_token');
        localStorage.removeItem('fintrack_user');
        setUser(null);
        setToken('');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [token]);

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    const authUser = response.data.user;
    setUser(authUser);
    setToken(response.data.token);
    localStorage.setItem('fintrack_token', response.data.token);
    localStorage.setItem('fintrack_user', JSON.stringify(authUser));
    return response.data;
  };

  const register = async (credentials) => {
    const response = await api.post('/auth/register', {
      ...credentials,
      role: 'CUSTOMER',
    });
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('fintrack_token');
    localStorage.removeItem('fintrack_user');
    setUser(null);
    setToken('');
  };

  const value = useMemo(() => ({ user, token, loading, login, register, logout, setUser }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
