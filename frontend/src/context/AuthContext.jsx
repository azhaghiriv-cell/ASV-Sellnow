import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'asv_user_session';
const ADMIN_STORAGE_KEY = 'asv_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const AuthContext = createContext(null);

function loadStored(key, tokenField) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.[tokenField] || Date.now() > parsed.expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadStored(STORAGE_KEY, 'otpToken'));
  const [admin, setAdmin] = useState(() => loadStored(ADMIN_STORAGE_KEY, 'token'));

  const login = ({ phone, name = '', otpToken }) => {
    const session = {
      phone,
      name,
      otpToken,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setUser(session);
    return session;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const adminLogin = ({ username, token }) => {
    const session = {
      username,
      token,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
    setAdmin(session);
    return session;
  };

  const adminLogout = () => {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        admin,
        isAdminAuthenticated: Boolean(admin),
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
