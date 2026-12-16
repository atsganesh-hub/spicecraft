import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchMe } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const setSession = (token, userData) => {
    localStorage.setItem('spicecraft_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('spicecraft_token');
    setUser(null);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('spicecraft_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await fetchMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem('spicecraft_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        setSession,
        setUser,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
