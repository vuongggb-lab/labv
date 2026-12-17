// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient, AuthUser, getStoredToken, setStoredToken } from '../services/api';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  serverOnline: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isStudent: boolean;
  login: (username: string, password: string) => Promise<AuthUser>;
  oauthLogin: (payload: {
    provider: 'google' | 'facebook';
    email: string;
    fullName: string;
    credential?: string;
    role?: 'student' | 'teacher';
    grade?: string;
  }) => Promise<AuthUser>;
  register: (payload: {
    username: string;
    password: string;
    fullName: string;
    email?: string;
    role: 'student' | 'teacher';
    grade?: string;
  }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  recordProgress: (payload: {
    completedExperimentId?: string;
    incrementLabRuns?: boolean;
    questionsDelta?: number;
    correctDelta?: number;
    xpDelta?: number;
    stageId?: string;
    stars?: number;
  }) => Promise<void>;
  logEvent: (action: string, detail: string, page: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const res = await apiClient.me();
      setUser(res.user);
      setServerOnline(true);
    } catch (err: any) {
      if (err?.message?.includes('Không thể kết nối')) {
        setServerOnline(false);
      } else {
        setStoredToken(null);
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (username: string, password: string) => {
    const res = await apiClient.login({ username, password });
    setStoredToken(res.token);
    setUser(res.user);
    setServerOnline(true);
    return res.user;
  };

  const oauthLogin = async (payload: {
    provider: 'google' | 'facebook';
    email: string;
    fullName: string;
    credential?: string;
    role?: 'student' | 'teacher';
    grade?: string;
  }) => {
    const res = await apiClient.oauthLogin(payload);
    setStoredToken(res.token);
    setUser(res.user);
    setServerOnline(true);
    return res.user;
  };

  const register = async (payload: {
    username: string;
    password: string;
    fullName: string;
    email?: string;
    role: 'student' | 'teacher';
    grade?: string;
  }) => {
    const res = await apiClient.register(payload);
    setStoredToken(res.token);
    setUser(res.user);
    setServerOnline(true);
    return res.user;
  };

  const logout = async () => {
    try {
      await apiClient.logout();
    } catch {
      // ignore if offline
    }
    setStoredToken(null);
    setUser(null);
  };

  const recordProgress = useCallback(async (payload: Parameters<typeof apiClient.updateProgress>[0]) => {
    if (!getStoredToken()) return;
    try {
      const res = await apiClient.updateProgress(payload);
      setUser(res.user);
    } catch {
      // non-fatal
    }
  }, []);

  const logEvent = useCallback((action: string, detail: string, page: string) => {
    apiClient.logEvent({ action, detail, page }).catch(() => {
      // silent background telemetry
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        serverOnline,
        isAdmin: user?.role === 'admin',
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student',
        login,
        oauthLogin,
        register,
        logout,
        refreshUser,
        recordProgress,
        logEvent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
