import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { UserRole } from '../types';
import { safeApiFetch, localAuthService, getServerUrl, isNativeApp } from '../services/api';

export interface AuthContextType {
  user: any | null;
  token: string | null;
  role: UserRole;
  setRole: (role: UserRole) => void;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role?: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(() => {
    try {
      const saved = localStorage.getItem('elmajilu_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('elmajilu_token');
    } catch {
      return null;
    }
  });

  const [role, setRoleState] = useState<UserRole>(() => {
    try {
      return (localStorage.getItem('elmajilu_role') as UserRole) || 'admin';
    } catch {
      return 'admin';
    }
  });

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    try {
      localStorage.setItem('elmajilu_role', newRole);
    } catch {}
  };

  // Sync user state to localStorage and derive role
  useEffect(() => {
    if (user) {
      try {
        localStorage.setItem('elmajilu_user', JSON.stringify(user));
      } catch {}
      const roleVal = typeof user.role === 'string' ? user.role : 'ADMIN';
      setRoleState(roleVal.toUpperCase() === 'OWNER' || roleVal.toUpperCase() === 'ADMIN' ? 'admin' : (roleVal.toLowerCase() as UserRole));
    } else {
      try {
        localStorage.removeItem('elmajilu_user');
      } catch {}
      setRoleState('admin');
    }
  }, [user]);

  // Token verification with server
  useEffect(() => {
    if (token) {
      try {
        localStorage.setItem('elmajilu_token', token);
      } catch {}

      if (token.startsWith('local_token_')) return;

      safeApiFetch<{ user: any; error?: string }>('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          if (res.ok && res.data?.user) {
            setUser(res.data.user);
          } else if (res.data?.error) {
            logout();
          }
        })
        .catch(() => {});
    } else {
      try {
        localStorage.removeItem('elmajilu_token');
      } catch {}
    }
  }, [token]);

  const login = async (email: string, pass: string) => {
    const serverResult = await safeApiFetch<{ token: string; user: any }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password: pass })
    });

    if (serverResult.ok && serverResult.data?.token && serverResult.data?.user) {
      setToken(serverResult.data.token);
      setUser(serverResult.data.user);
      return;
    }

    if (serverResult.isHtmlFallback || !getServerUrl() || isNativeApp() || serverResult.status === 0) {
      try {
        const localData = localAuthService.loginLocal(email, pass);
        setToken(localData.token);
        setUser(localData.user);
        return;
      } catch (err: any) {
        throw new Error(err.message || 'فشل تسجيل الدخول المحلي');
      }
    }

    throw new Error(serverResult.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
  };

  const register = async (name: string, email: string, pass: string, roleParam = 'CLIENT') => {
    const serverResult = await safeApiFetch<{ token: string; user: any }>('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), password: pass, role: roleParam })
    });

    if (serverResult.ok && serverResult.data?.token && serverResult.data?.user) {
      setToken(serverResult.data.token);
      setUser(serverResult.data.user);
      return;
    }

    if (serverResult.isHtmlFallback || !getServerUrl() || isNativeApp() || serverResult.status === 0) {
      try {
        const localData = localAuthService.registerLocal(name, email, pass, roleParam);
        setToken(localData.token);
        setUser(localData.user);
        return;
      } catch (err: any) {
        throw new Error(err.message || 'فشل التسجيل المحلي');
      }
    }

    throw new Error(serverResult.error || 'فشل إنشاء الحساب، يرجى المحاولة لاحقاً');
  };

  const loginAsGuest = () => {
    const guestUser = {
      id: 'guest',
      name: 'ضيف تجريبي',
      email: 'guest@elmajilu.com',
      role: 'ADMIN'
    };
    setUser(guestUser);
    setToken('local_token_guest');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem('elmajilu_user');
      localStorage.removeItem('elmajilu_token');
    } catch {}
  };

  const value = useMemo<AuthContextType>(() => ({
    user,
    token,
    role,
    setRole,
    login,
    register,
    loginAsGuest,
    logout
  }), [user, token, role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
