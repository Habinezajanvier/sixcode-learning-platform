import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "@/app/lib/api";
import { queryClient } from "@/app/lib/queryClient";
import {
  AUTH_LOGOUT_EVENT,
  clearSession,
  getAccessToken,
  readStoredUser,
  storeSession,
  storeUser,
} from "@/app/lib/session";

interface AuthContextValue {
  user: IUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<IUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(readStoredUser);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    queryClient.clear();
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_LOGOUT_EVENT, logout);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, logout);
  }, [logout]);

  // The stored user can lag behind role and permission changes on the platform, and a
  // dead token is only discovered by using it.
  useEffect(() => {
    if (!getAccessToken()) return;
    api.auth
      .me()
      .then(({ data }) => {
        storeUser(data);
        setUser(data);
      })
      .catch(() => undefined);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const { data } = await api.auth.login(payload);

    if ("needsVerification" in data) {
      throw {
        code: "EMAIL_NOT_VERIFIED",
        message: `Check ${data.email} for the code the SixCode platform sent, verify your email there, then sign in again.`,
        statusCode: 403,
      } satisfies AppError;
    }

    storeSession(data);
    setUser(data.user);
    return data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
