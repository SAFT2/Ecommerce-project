import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/axios';

const AuthContext = createContext(null);

const USER_STORAGE_KEY = 'user';
const TOKEN_STORAGE_KEY = 'token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const isAdmin = user?.role === 'admin';

  const persistAuthData = (nextUser, nextToken) => {
    if (nextUser && nextToken) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      return;
    }

    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  const setAuthData = (payload) => {
    const nextToken = payload?.token || null;
    const nextUser = payload
      ? {
          id: payload.id,
          name: payload.name,
          email: payload.email,
          role: payload.role,
        }
      : null;

    setUser(nextUser);
    setToken(nextToken);
    setIsAuthReady(true);
    persistAuthData(nextUser, nextToken);
  };

  const getErrorMessage = (error, fallbackMessage) =>
    error?.userMessage || error?.response?.data?.message || fallbackMessage;

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuthData(data);
      toast.success('Logged in successfully');
      return data;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed'));
      throw error;
    }
  };

  const register = async (name, email, password) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setAuthData(data);
      toast.success('Account created successfully');
      return data;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed'));
      throw error;
    }
  };

  const logout = () => {
    setAuthData(null);
    toast.success('Logged out successfully');
  };

  useEffect(() => {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!storedUser || !storedToken) {
      setIsAuthReady(true);
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setToken(storedToken);
    } catch {
      persistAuthData(null, null);
      setUser(null);
      setToken(null);
    } finally {
      setIsAuthReady(true);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAdmin,
      isAuthReady,
      login,
      register,
      logout,
    }),
    [user, token, isAdmin, isAuthReady]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}