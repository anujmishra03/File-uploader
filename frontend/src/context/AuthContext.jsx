import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loginUser, registerUser } from '../api/authApi';
import {
  setUnauthorizedHandler,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../api/client';
import { decodeJwt } from '../utils/decodeJwt';

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (token && user && typeof user === 'object') {
      const payload = decodeJwt(token);
      if (!payload) {
        clearStoredSession();
        return { token: null, user: null, expired: false };
      }
      if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
        clearStoredSession();
        return { token: null, user: null, expired: true };
      }
      return { token, user, expired: false };
    }
  } catch {
    // Corrupted storage — treat as logged out
    clearStoredSession();
  }
  return { token: null, user: null, expired: false };
}

function persistSession(token, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function AuthProvider({ children }) {
  const [initialSession] = useState(readStoredSession);
  const [session, setSession] = useState({
    token: initialSession.token,
    user: initialSession.user,
  });
  const [sessionExpired, setSessionExpired] = useState(initialSession.expired);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearStoredSession();
      setSession({ token: null, user: null });
      setSessionExpired(true);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (!data?.token || !data?.user) {
      throw new Error('Unexpected login response from server.');
    }
    persistSession(data.token, data.user);
    setSessionExpired(false);
    setSession({ token: data.token, user: data.user });
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    // Registration does not return a token in this API; the user signs in next.
    return registerUser(payload);
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setSession({ token: null, user: null });
    setSessionExpired(false);
  }, []);

  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);

  const value = useMemo(() => {
    const payload = decodeJwt(session.token);
    return {
      token: session.token,
      user: session.user,
      isAuthenticated: Boolean(session.token && session.user),
      tokenExpiresAt: payload?.exp ? payload.exp * 1000 : null,
      sessionExpired,
      clearSessionExpired,
      login,
      register,
      logout,
    };
  }, [session, sessionExpired, clearSessionExpired, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
