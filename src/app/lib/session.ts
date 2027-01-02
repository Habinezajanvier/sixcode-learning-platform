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

/**
 * A user the app can rely on, or `null`: the backend relays the platform's answer
 * unchecked, and storage can hold anything. One without a name goes by their email.
 */
export function parseUser(value: unknown): IUser | null {
  if (!value || typeof value !== "object") return null;
  const user = value as Partial<IUser>;
  if (
    typeof user.id !== "string" ||
    typeof user.email !== "string" ||
    !Array.isArray(user.permissions)
  ) {
    return null;
  }
  return { ...(user as IUser), name: user.name || user.email };
}

/** The user saved by the last sign-in, or `null` when signed out or unreadable. */
export function readStoredUser(): IUser | null {
  const stored = localStorage.getItem(USER_KEY);
  if (!stored || !getAccessToken()) return null;
  try {
    return parseUser(JSON.parse(stored));
  } catch {
    return null;
  }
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
