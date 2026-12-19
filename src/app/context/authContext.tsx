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
  AUTH_USER_EVENT,
  clearSession,
  readStoredUser,
  storeAuthUser,
  storeTokens,
} from "@/app/lib/session";

interface AuthContextValue {
  user: IUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<IUser>;
  logout: () => void;
  setSession: (session: IAuthSession) => void;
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

  // The request layer refreshes the session on any 401, so the user it gets back
  // arrives here as an event rather than a return value.
  useEffect(() => {
    const handleAuthUser = (event: Event) => {
      setUser((event as CustomEvent<IUser>).detail);
    };
    window.addEventListener(AUTH_USER_EVENT, handleAuthUser);
    return () => window.removeEventListener(AUTH_USER_EVENT, handleAuthUser);
  }, []);

  const setSession = useCallback((session: IAuthSession) => {
    storeTokens(session.access_token, session.refresh_token);
    setUser(storeAuthUser(session.user));
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const { data } = await api.auth.login(payload);
    storeTokens(data.access_token, data.refresh_token);
    const appUser = storeAuthUser(data.user);
    setUser(appUser);
    return appUser;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        setSession,
      }}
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
