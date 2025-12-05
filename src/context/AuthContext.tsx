// src/context/AuthContext.tsx
import React, {
  createContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '@/src/api/client';

type User = {
  id: number;
  name: string;
  email: string;
  has_completed_history?: boolean | number;
  // puedes agregar más campos si quieres
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: User | null) => void; // para actualizar desde historia clínica
};

export const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  initializing: true,
  login: async () => {},
  logout: async () => {},
  setUser: () => {},
});

const TOKEN_KEY = '@miDoctorToken';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true);

  // 👉 Helper para poner/quitar el header Authorization global de axios
  const applyAuthHeader = (tk: string | null) => {
    if (tk) {
      (api.defaults.headers as any).common = {
        ...(api.defaults.headers as any).common,
        Authorization: `Bearer ${tk}`,
      };
    } else {
      if ((api.defaults.headers as any).common) {
        delete (api.defaults.headers as any).common.Authorization;
      }
    }
  };

  // 🔹 Cargar token al abrir la app
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
        if (storedToken) {
          setToken(storedToken);
          applyAuthHeader(storedToken);

          // Preguntar al backend quién soy
          try {
            const res = await api.get('/auth/me');
            setUser(res.data);
          } catch (e) {
            // si falla /auth/me, limpiamos token
            console.log('Error /auth/me, limpiando token', (e as any)?.message);
            await AsyncStorage.removeItem(TOKEN_KEY);
            setToken(null);
            applyAuthHeader(null);
            setUser(null);
          }
        }
      } catch (e) {
        console.log('Error leyendo token de AsyncStorage', (e as any)?.message);
      } finally {
        setInitializing(false);
      }
    };

    initAuth();
  }, []);

  // 🔐 Login
  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { user: u, token: tk } = res.data;

    setUser(u);
    setToken(tk);
    applyAuthHeader(tk);
    await AsyncStorage.setItem(TOKEN_KEY, tk);
  };

  // 🚪 Logout
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // aunque falle, borramos todo local
      console.log('Error en /auth/logout', (e as any)?.message);
    }
    setUser(null);
    setToken(null);
    applyAuthHeader(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        initializing,
        login,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
