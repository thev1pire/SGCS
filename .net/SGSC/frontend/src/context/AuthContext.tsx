/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  AUTH_REFRESH_TOKEN_KEY,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
} from '../api/axiosClient';
import { authApi } from '../api/authApi';
import {
  RoleUtilisateur,
  type RegisterPayload,
  type Utilisateur,
} from '../types/cinema';

interface AuthContextValue {
  user: Utilisateur | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isClient: boolean;
  isCaissier: boolean;
  isAdmin: boolean;
  hasRole: (roles: RoleUtilisateur[]) => boolean;
  login: (email: string, motDePasse: string) => Promise<Utilisateur>;
  register: (payload: RegisterPayload) => Promise<Utilisateur>;
  loginDemo: (role: RoleUtilisateur) => Utilisateur;
  logout: () => void;
}

export function getDefaultRouteForRole(role: RoleUtilisateur): string {
  if (role === RoleUtilisateur.Admin) return '/admin';
  if (role === RoleUtilisateur.Caissier) return '/caissier/guichet';
  return '/';
}

export function canRoleAccessPath(role: RoleUtilisateur, pathname: string): boolean {
  if (role === RoleUtilisateur.Admin) {
    return pathname.startsWith('/admin');
  }
  if (role === RoleUtilisateur.Caissier) {
    return pathname.startsWith('/caissier');
  }
  return !pathname.startsWith('/admin') && !pathname.startsWith('/caissier');
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const DEMO_USERS: Record<RoleUtilisateur, Utilisateur> = {
  Client: {
    id: 101,
    nom: 'YACOUBI',
    prenom: 'Yasser',
    email: 'client@example.com',
    telephone: '+212 6 12 34 56 78',
    role: RoleUtilisateur.Client,
    estActif: true,
    dateCreation: '2026-01-15T10:00:00Z',
  },
  Caissier: {
    id: 201,
    nom: 'HANI',
    prenom: 'Issam',
    email: 'guichet@example.com',
    telephone: '+212 6 98 76 54 32',
    role: RoleUtilisateur.Caissier,
    estActif: true,
    dateCreation: '2026-01-10T09:00:00Z',
  },
  Admin: {
    id: 1,
    nom: 'AGAZZOUM',
    prenom: 'Ahmed Amine',
    email: 'admin@example.com',
    telephone: '+212 6 00 11 22 33',
    role: RoleUtilisateur.Admin,
    estActif: true,
    dateCreation: '2026-01-01T08:00:00Z',
  },
};

function readStoredUser(): Utilisateur | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Utilisateur;
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token?.startsWith('demo-jwt-') && saved.role in DEMO_USERS) {
      const current = DEMO_USERS[saved.role];
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(current));
      return current;
    }
    return saved;
  } catch {
    localStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(AUTH_TOKEN_KEY),
  );
  const [user, setUser] = useState<Utilisateur | null>(() => readStoredUser());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    const currentToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (currentToken && !currentToken.startsWith('demo-jwt-')) {
      void authApi.logout().catch(() => {});
    }
    clearSession();
  }, [clearSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('sgsc:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('sgsc:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const login = useCallback(async (email: string, motDePasse: string) => {
    setIsLoading(true);
    try {
      const data = await authApi.login({ email, motDePasse });
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      if (data.refreshToken) {
        localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, data.refreshToken);
      } else {
        localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      }
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.utilisateur));
      setToken(data.token);
      setUser(data.utilisateur);
      return data.utilisateur;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true);
    try {
      const data = await authApi.register(payload);
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      if (data.refreshToken) {
        localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, data.refreshToken);
      } else {
        localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      }
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.utilisateur));
      setToken(data.token);
      setUser(data.utilisateur);
      return data.utilisateur;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginDemo = useCallback((role: RoleUtilisateur): Utilisateur => {
    const demoUser = DEMO_USERS[role];
    const demoToken = `demo-jwt-${role.toLowerCase()}-${Date.now()}`;
    localStorage.setItem(AUTH_TOKEN_KEY, demoToken);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(demoUser));
    setToken(demoToken);
    setUser(demoUser);
    return demoUser;
  }, []);

  const hasRole = useCallback(
    (roles: RoleUtilisateur[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      isClient: user?.role === RoleUtilisateur.Client,
      isCaissier: user?.role === RoleUtilisateur.Caissier,
      isAdmin: user?.role === RoleUtilisateur.Admin,
      hasRole,
      login,
      register,
      loginDemo,
      logout,
    }),
    [user, token, isLoading, hasRole, login, register, loginDemo, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur d’un AuthProvider.');
  }
  return context;
}
