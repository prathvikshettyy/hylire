import React, { createContext, useState, useEffect, useContext } from 'react';
import { API_BASE_URL } from '../services/api';
import {
  clearStoredSession,
  getStoredSession,
  loginUser,
  registerUser
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiBaseUrl] = useState(API_BASE_URL);

  useEffect(() => {
    const session = getStoredSession();
    if (session.user && session.token) {
      setUser(session.user);
      setToken(session.token);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const result = await loginUser(email, password);
    if (result.success) {
      setUser(result.user);
      setToken(result.token);
    }
    return result;
  };

  const register = async (email, password, fullName, role) => {
    return registerUser({
      email,
      password,
      fullName,
      role,
      currentUser: user,
      token
    });
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    clearStoredSession();
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, apiBaseUrl }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
