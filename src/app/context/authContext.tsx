import { useCallback, useEffect, useState } from "react";
import api from "@/app/lib/api";
import { queryClient } from "@/app/lib/queryClient";
import {
  AUTH_LOGOUT_EVENT,
  clearSession,
  getAccessToken,
  parseUser,
  readStoredUser,
  storeSession,
  storeUser,
} from "@/app/lib/session";
import { AuthContext } from "./auth";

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
        const fresh = parseUser(data);
        if (!fresh) return;
        storeUser(fresh);
        setUser(fresh);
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

    const signedIn = parseUser(data.user);
    if (!signedIn) {
      throw {
        code: "INVALID_USER",
        message: "Your account details couldn't be read. Try again later.",
        statusCode: 502,
      } satisfies AppError;
    }

    storeSession({ token: data.token, user: signedIn });
    setUser(signedIn);
    return signedIn;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
