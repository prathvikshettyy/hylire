import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { API_BASE_URL } from '../services/api';
import {
  clearStoredSession,
  clearWorkspaceCache,
  fetchUserFromSession,
  loginUser,
  logoutUser,
  registerUser,
  restoreSession
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiBaseUrl] = useState(API_BASE_URL);

  useEffect(() => {
    let active = true;

    restoreSession().then((session) => {
      if (!active) return;
      if (session?.user && session?.token) {
        setUser(session.user);
        setToken(session.token);
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    });

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        active = false;
      };
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        setToken(null);
        clearStoredSession();
        clearWorkspaceCache();
        return;
      }
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED' || event === 'SIGNED_IN') {
        fetchUserFromSession(session).then((hydrated) => {
          if (!active || !hydrated) return;
          setUser(hydrated.user);
          setToken(hydrated.token);
        });
      }
    });

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    clearWorkspaceCache();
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
    logoutUser();
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, apiBaseUrl }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
