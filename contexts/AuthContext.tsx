// contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiService from '../services/api';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  doorNumber?: string;
  buildingName?: string;
  street?: string;
  city?: string;
  state?: string;
  pincode?: string;
  createdAt?: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Login-specific states
  loading: boolean;
  error: string | null;
  clearError: () => void;

  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  updateUserProfile: (userData: Partial<User>) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Login states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userInfo = await AsyncStorage.getItem('userInfo');
      if (token && userInfo) {
        setUser(JSON.parse(userInfo));
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ApiService.login(email, password);
      setUser(response.user);
      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('userInfo', JSON.stringify(response.user));
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  const register = async (userData: any) => {
    try {
      const response = await ApiService.register(userData);
      setUser(response.user);
      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('userInfo', JSON.stringify(response.user));
    } catch (err) {
      throw err;
    }
  };

  const logout = async () => {
    try {
      await ApiService.logout();
      setUser(null);
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userInfo');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    setUser(prev => (prev ? { ...prev, ...userData } : null));
    AsyncStorage.setItem('userInfo', JSON.stringify({ ...user, ...userData })).catch(console.error);
  };
  const updateUserProfile = async (userData: Partial<User>): Promise<User> => {
    if (!user) throw new Error('User not logged in');
    try {
      const updatedUser = await ApiService.updateUserProfile({ id: user.id, ...userData });
      setUser(updatedUser);
      await AsyncStorage.setItem('userInfo', JSON.stringify(updatedUser));
      return updatedUser;
    } catch (err) {
      console.error('Profile update failed:', err);
      throw err;
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    loading,
    error,
    clearError,
    login,
    register,
    logout,
    updateUser,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
