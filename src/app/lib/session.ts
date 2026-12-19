/**
 * The stored session — tokens and the user they were issued for. Lives outside
 * `AuthContext` because the request layer refreshes the session from an axios
 * interceptor, where React state is out of reach.
 */

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const USER_KEY = "user";

/** Carries the user a refresh just issued back to `AuthContext`. */
export const AUTH_USER_EVENT = "auth:user";

/** Asks `AuthContext` to sign out, for callers outside the React tree. */
export const AUTH_LOGOUT_EVENT = "auth:logout";

/** The access token the private api instance sends as a bearer header. */
export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/** The refresh token traded for a new pair once the access token expires. */
export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/** Persists a freshly issued token pair. */
export function storeTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

/** The user saved by the last sign-in, or `null` when signed out. */
export function readStoredUser(): IUser | null {
  const stored = localStorage.getItem(USER_KEY);
  return stored ? (JSON.parse(stored) as IUser) : null;
}

/**
 * Adapts the auth payload's user onto the shape the rest of the app reads.
 * `fullName` is composed here because the payload omits it.
 */
export function toAppUser(authUser: IAuthUser): IUser {
  return {
    ...authUser,
    fullName: `${authUser.firstName} ${authUser.lastName}`.trim(),
  };
}

/**
 * Persists the user an auth endpoint returned, replacing the stored one wholesale so
 * a role the backend has just revoked cannot survive as a leftover field.
 */
export function storeAuthUser(authUser: IAuthUser): IUser {
  const appUser = toAppUser(authUser);
  localStorage.setItem(USER_KEY, JSON.stringify(appUser));
  return appUser;
}

/**
 * Stores the user and announces it on the window so `AuthContext` re-renders against
 * the session a background refresh just issued.
 */
export function publishAuthUser(authUser: IAuthUser): void {
  const appUser = storeAuthUser(authUser);
  window.dispatchEvent(
    new CustomEvent<IUser>(AUTH_USER_EVENT, { detail: appUser }),
  );
}

/** Drops every trace of the session from storage. */
export function clearSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
