import axios from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockHttp } from "@/test/http";
import axiosInstance from "./axios";

const backendError = (statusCode: number, code: string) => ({
  success: false,
  error: { statusCode, code, message: `${code} happened` },
});

describe("axios request layer", () => {
  let http: ReturnType<typeof mockHttp> | undefined;
  const errors: AppError[] = [];
  const onError = (event: Event) =>
    errors.push((event as CustomEvent<AppError>).detail);
  window.addEventListener("api:error", onError);

  afterEach(() => {
    http?.restore();
    errors.length = 0;
  });

  it("normalises a backend error into an AppError and reports it once", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 404,
      data: backendError(404, "NOT_FOUND"),
    }));

    await expect(axiosInstance.get("/courses/x")).rejects.toEqual({
      code: "NOT_FOUND",
      message: "NOT_FOUND happened",
      statusCode: 404,
      details: undefined,
    });
    expect(http.calls).toHaveLength(1);
    expect(errors.map((e) => e.code)).toEqual(["NOT_FOUND"]);
  });

  it("does not report failures of silent requests", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 404,
      data: backendError(404, "NOT_FOUND"),
    }));

    await expect(
      axiosInstance.get("/courses/x", { silent: true }),
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(errors).toEqual([]);
  });

  it("retries a 5xx before reporting it once", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 503,
      data: backendError(503, "SERVICE_UNAVAILABLE"),
    }));

    await expect(axiosInstance.get("/health")).rejects.toMatchObject({
      statusCode: 503,
    });
    expect(http.calls).toHaveLength(3);
    expect(errors).toHaveLength(1);
  });

  it("neither retries nor reports a cancelled request", async () => {
    http = mockHttp(axiosInstance, () => ({ status: 200, data: {} }));
    const controller = new AbortController();
    controller.abort();

    const request = axiosInstance.get("/courses", {
      signal: controller.signal,
    });

    await expect(request).rejects.toSatisfy(axios.isCancel);
    expect(http.calls.length).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  it("signs out on a 401 without retrying", async () => {
    localStorage.setItem("access_token", "expired");
    const onLogout = vi.fn();
    window.addEventListener("auth:logout", onLogout);
    http = mockHttp(axiosInstance, () => ({
      status: 401,
      data: backendError(401, "UNAUTHORIZED"),
    }));

    await expect(axiosInstance.get("/progress/enrollments")).rejects.toEqual(
      expect.objectContaining({ code: "SESSION_EXPIRED", statusCode: 401 }),
    );
    expect(http.calls).toHaveLength(1);
    expect(http.calls[0].headers.Authorization).toBe("Bearer expired");
    expect(localStorage.getItem("access_token")).toBeNull();
    expect(onLogout).toHaveBeenCalledOnce();
    window.removeEventListener("auth:logout", onLogout);
  });
});
