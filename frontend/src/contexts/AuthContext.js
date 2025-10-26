import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  const fetchProfile = async () => {
    try {
      const response = await authAPI.getProfile();
      setUser(response.data.user);
    } catch (error) {
      console.error('Error fetching profile:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    try {
      // Clear any existing token before login
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      
      const response = await authAPI.login({ 
        email: email.trim().toLowerCase(), 
        password 
      });
      
      if (response.data.success) {
        const { token: newToken, user: newUser } = response.data;
        
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(newUser);
        
        return { success: true, user: newUser };
      } else {
        return { success: false, message: 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      // Clear any existing token before registration
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      
      const normalizedData = {
        ...userData,
        email: userData.email.trim().toLowerCase(),
        name: userData.name.trim()
      };
      
      const response = await authAPI.register(normalizedData);
      
      if (response.data.success) {
        const { token: newToken, user: newUser } = response.data;
        
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(newUser);
        
        return { success: true, user: newUser };
      } else {
        return { success: false, message: 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (token) {
      await fetchProfile();
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    refreshUser,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};