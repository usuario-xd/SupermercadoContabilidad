import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ApiError, api } from '../lib/api';

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  Rol: string;
  sucursal: string;
}

interface AuthContextValue {
  usuario: AuthUser | null;
  cargando: boolean;
  errorInicial: string;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<AuthUser | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorInicial, setErrorInicial] = useState('');

  useEffect(() => {
    let activo = true;
    api.get<AuthUser>('/auth/me').then(
      (actual) => {
        if (activo) setUsuario(actual);
      },
      (error: unknown) => {
        if (!activo) return;
        if (error instanceof ApiError && error.status === 401) {
          setUsuario(null);
          return;
        }
        setErrorInicial(error instanceof Error ? error.message : 'No se pudo verificar la sesión.');
      },
    ).finally(() => {
      if (activo) setCargando(false);
    });
    return () => { activo = false; };
  }, []);

  const login = async (email: string, password: string) => {
    const autenticado = await api.post<AuthUser>('/auth/login', { email, password });
    setErrorInicial('');
    setUsuario(autenticado);
    return autenticado;
  };

  const logout = async () => {
    await api.post<{ success: boolean }>('/auth/logout', {});
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, cargando, errorInicial, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
