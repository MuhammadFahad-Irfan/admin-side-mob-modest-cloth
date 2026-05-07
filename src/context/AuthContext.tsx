import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { storage } from '@/lib/storage';
import { authService } from '@/lib/services';

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  email: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = await storage.getToken();
        if (token) {
          setIsAuthenticated(true);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async (loginEmail: string, password: string) => {
    const result = await authService.login(loginEmail, password);
    if (!result?.token) {
      throw { message: 'Login response missing token' };
    }
    await storage.saveToken(result.token);
    setEmail(result.email);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    // Always clear locally, even if the server call fails (per API guide).
    try {
      await authService.logout();
    } catch {
      // ignore — token may already be expired
    }
    await storage.clearToken();
    setIsAuthenticated(false);
    setEmail(null);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isLoading, email, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
