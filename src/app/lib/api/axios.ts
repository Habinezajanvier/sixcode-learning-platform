import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { VITE_API_BASE_URL, VITE_API_RETRY_COUNT } from "@/app/lib/constant";
import {
  AUTH_LOGOUT_EVENT,
  clearSession,
  getAccessToken,
  getRefreshToken,
  publishAuthUser,
  storeTokens,
} from "@/app/lib/session";

const BASE_URL = VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";

declare module "axios" {
  export interface AxiosRequestConfig {
    /** Suppresses the `api:error` dispatch for callers that report the failure themselves. */
    silent?: boolean;
    /** Prevents retrying latency-sensitive requests. */
    skipRetry?: boolean;
  }
}

/**
 * Narrows the `unknown` from a `catch` block. Both axios instances reject with an
 * `AppError`, so callers can read `statusCode`/`code` instead of guessing at the cause.
 */
export function isAppError(error: unknown): error is AppError {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "statusCode" in error
  );
}

function parseError(error: AxiosError<BackendError>): AppError {
  const backendError = error.response?.data?.error;

  if (backendError?.code && backendError?.message) {
    return {
      code: backendError.code,
      message: backendError.message,
      statusCode: backendError.statusCode ?? error.response?.status ?? 0,
      details: backendError.details,
    };
  }

  return {
    code: "NETWORK_ERROR",
    message: error.message ?? "Something went wrong",
    statusCode: error.response?.status ?? 0,
  };
}

const MAX_RETRIES = Number(VITE_API_RETRY_COUNT) || 2;
const RETRY_DELAY_MS = 500;

const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

/** 4xx responses, 401 included, will not resolve on their own, so only network errors and 5xx are retried. */
function shouldRetry(statusCode: number): boolean {
  return statusCode === 0 || statusCode >= 500;
}

function dispatchError(appError: AppError) {
  window.dispatchEvent(
    new CustomEvent<AppError>("api:error", { detail: appError }),
  );
}

/**
 * Retries 5xx and network failures, then reports the failure exactly once — after the
 * final attempt — so a retried request never toasts more than one that fails outright.
 *
 * Registered last on each instance so it owns every `api:error` dispatch.
 */
function applyRetryInterceptor(instance: AxiosInstance) {
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<BackendError> | AppError) => {
      // An AppError here comes from the 401 refresh flow: it is deliberately silent
      // (logout handles it) and has no config to replay.
      if (isAppError(error)) return Promise.reject(error);

      const request = error.config as InternalAxiosRequestConfig & {
        _retryCount?: number;
      };

      const appError = parseError(error);

      if (request && !request.skipRetry && shouldRetry(appError.statusCode)) {
        request._retryCount = request._retryCount ?? 0;

        if (request._retryCount < MAX_RETRIES) {
          request._retryCount += 1;
          await wait(RETRY_DELAY_MS * request._retryCount);
          return instance(request);
        }
      }

      if (!request?.silent) dispatchError(appError);

      return Promise.reject(appError);
    },
  );
}

export const publicApi = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

applyRetryInterceptor(publicApi);

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

let isRefreshing = false;

type QueueItem = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

let failedQueue: QueueItem[] = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((item) => {
    if (error) item.reject(error);
    else item.resolve(token!);
  });
  failedQueue = [];
}

function handleLogout() {
  clearSession();
  window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
}

axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Registered before applyRetryInterceptor so it runs first: a 401 must enter the
// refresh flow rather than be replayed by the retry interceptor.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<BackendError>) => {
    const originalRequest = error.config as
      (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    const appError = parseError(error);

    if (appError.statusCode !== 401) return Promise.reject(error);

    if (!originalRequest || originalRequest._retry) {
      return Promise.reject(appError);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      isRefreshing = false;
      processQueue(new Error("No refresh token"), null);
      handleLogout();
      return Promise.reject({
        code: "NO_REFRESH_TOKEN",
        message: "Session expired",
        statusCode: 401,
      } satisfies AppError);
    }

    try {
      const { data } = await publicApi.post<RefreshResponse>("/auth/refresh", {
        refreshToken,
      } satisfies RefreshPayload);

      storeTokens(data.data.access_token, data.data.refresh_token);

      if (data.data.user) publishAuthUser(data.data.user);

      originalRequest.headers.Authorization = `Bearer ${data.data.access_token}`;

      processQueue(null, data.data.access_token);

      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      handleLogout();
      return Promise.reject({
        code: "SESSION_EXPIRED",
        message: "Session expired. Please log in again.",
        statusCode: 401,
      } satisfies AppError);
    } finally {
      isRefreshing = false;
    }
  },
);

applyRetryInterceptor(axiosInstance);

export default axiosInstance;
