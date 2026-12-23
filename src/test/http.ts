import {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

interface Reply {
  status: number;
  data?: unknown;
}

type Handler = (config: InternalAxiosRequestConfig) => Reply | Promise<Reply>;

/**
 * Replaces an axios instance's transport so tests exercise the real interceptors
 * (retry, 401, `api:error`) without a network. Non-2xx replies reject the way the
 * browser adapter does. Returns the configs of every request made, retries included.
 */
export function mockHttp(instance: AxiosInstance, handler: Handler) {
  const calls: InternalAxiosRequestConfig[] = [];
  const original = instance.defaults.adapter;

  instance.defaults.adapter = async (config) => {
    calls.push(config);
    if (config.signal?.aborted) {
      throw new AxiosError("canceled", AxiosError.ERR_CANCELED, config);
    }
    const reply = await handler(config);
    const response: AxiosResponse = {
      data: reply.data ?? "",
      status: reply.status,
      statusText: String(reply.status),
      headers: new AxiosHeaders(),
      config,
    };
    if (reply.status >= 200 && reply.status < 300) return response;
    throw new AxiosError(
      `Request failed with status code ${reply.status}`,
      reply.status >= 500
        ? AxiosError.ERR_BAD_RESPONSE
        : AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      response,
    );
  };

  return {
    calls,
    restore: () => {
      instance.defaults.adapter = original;
    },
  };
}

/** A paginated envelope as the backend's response interceptor builds it. */
export function page<T>(rows: T[], pageNumber = 1, totalPages = 1) {
  return {
    success: true,
    data: rows,
    meta: {
      page: pageNumber,
      limit: rows.length,
      total: rows.length * totalPages,
      totalPages,
      hasNext: pageNumber < totalPages,
      hasPrevious: pageNumber > 1,
    },
  };
}
