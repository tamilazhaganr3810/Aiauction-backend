import { createContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { setUnauthorizedHandler } from '../services/apiClient';

interface AuthContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('aiuction_prefs');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const setUser = (next: User | null) => {
    setUserState(next);
    if (next) {
      localStorage.setItem('aiuction_prefs', JSON.stringify(next));
    } else {
      localStorage.removeItem('aiuction_prefs');
    }
  };

  const logout = () => setUser(null);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
