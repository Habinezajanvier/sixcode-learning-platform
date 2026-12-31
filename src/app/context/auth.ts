import { createContext, useContext } from "react";

export interface AuthContextValue {
  user: IUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<IUser>;
  logout: () => void;
}

/**
 * Lives apart from `AuthProvider` so a hot update to the provider keeps this object;
 * a recreated context leaves consumers reading `null`.
 */
export const AuthContext = createContext<AuthContextValue | null>(null);

/** The signed-in user and the session actions; throws outside `<AuthProvider>`. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
