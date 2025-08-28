import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Partial<User>) => Promise<boolean>;
  isAuthenticated: boolean;
  isValidatedCustomer: boolean;
  canAccessCart: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await authApi.login(email, password);
      
      const userData: User = {
        id: response.user.id,
        email: response.user.email,
        firstName: response.user.firstName || '',
        lastName: response.user.lastName || '',
        company: response.user.company || '',
        phone: response.user.phone || '',
        address: response.user.address || '',
        city: response.user.city || '',
        province: response.user.province || '',
        postalCode: response.user.postalCode || '',
        neq: response.user.neq || '',
        siret: response.user.siret || '',
        role: response.user.role === 'admin' ? 'admin' : 'wholesale_customer',
        isValidated: response.user.isValidated,
        createdAt: new Date().toISOString()
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', response.token);
      
      return true;
    } catch (error) {
      console.error('Erreur de connexion:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const register = async (userData: Partial<User>): Promise<boolean> => {
    try {
      setLoading(true);
      await authApi.register({
        email: userData.email || '',
        password: userData.password || '',
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        company: userData.company || '',
        phone: userData.phone || '',
        neq: userData.neq || '',
        address: userData.address || '',
        city: userData.city || '',
        postalCode: userData.postalCode || '',
        province: userData.province || '',
      });
      
      return true;
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const isAuthenticated = !!user;
  const isValidatedCustomer = !!(user && user.isValidated);
  const canAccessCart = !!(user && (user.isValidated || user.role === 'admin'));

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      register,
      isAuthenticated,
      isValidatedCustomer,
      canAccessCart,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};