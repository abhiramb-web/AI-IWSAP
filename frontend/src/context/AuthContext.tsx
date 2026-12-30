import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

import { api } from "../services/api";

export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  updateUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

function getStoredAuth() {
  try {
    const token = sessionStorage.getItem("access_token");
    const userData = sessionStorage.getItem("auth_user");

    return {
      token,
      user: userData ? (JSON.parse(userData) as User) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState(getStoredAuth);

  const saveAuth = useCallback((response: AuthResponse) => {
    sessionStorage.setItem("access_token", response.access_token);
    sessionStorage.setItem("auth_user", JSON.stringify(response.user));

    setAuth({
      token: response.access_token,
      user: response.user,
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });

    saveAuth(response);
  }, [saveAuth]);

  const register = useCallback(async (
    name: string,
    email: string,
    password: string
  ) => {
    const response = await api.post<AuthResponse>("/auth/register", {
      name,
      email,
      password,
    });

    saveAuth(response);
  }, [saveAuth]);

  const updateUser = useCallback((user: User) => {
    sessionStorage.setItem("auth_user", JSON.stringify(user));

    setAuth((previous) => ({
      ...previous,
      user,
    }));
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("auth_user");

    setAuth({ token: null, user: null });
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        isAuthenticated: Boolean(auth.token && auth.user),
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
