/**
 * The stored session — the platform token and the user it was issued for. Lives
 * outside `AuthContext` because the request layer reads the token from an axios
 * interceptor, where React state is out of reach.
 */

const TOKEN_KEY = "access_token";
const USER_KEY = "user";

/** Asks `AuthContext` to sign out, for callers outside the React tree. */
export const AUTH_LOGOUT_EVENT = "auth:logout";

/** The token the private api instance sends as a bearer header. */
export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** The user saved by the last sign-in, or `null` when signed out. */
export function readStoredUser(): IUser | null {
  const stored = localStorage.getItem(USER_KEY);
  return stored && getAccessToken() ? (JSON.parse(stored) as IUser) : null;
}

/** Persists a freshly issued session. */
export function storeSession({ token, user }: IAuthSession): void {
  localStorage.setItem(TOKEN_KEY, token);
  storeUser(user);
}

/**
 * Replaces the stored user wholesale so a permission the platform has just revoked
 * cannot survive as a leftover field.
 */
export function storeUser(user: IUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Drops every trace of the session from storage. */
export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
