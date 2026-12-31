import { afterEach, describe, expect, it } from "vitest";
import { mockHttp } from "@/test/http";
import axiosInstance from "../axios";
import submissionsApi from "./submissions.api";

const ID = "6f1c2b9e-1f0a-4c8e-9d3b-2a7e5c4b1d00";
const body: CreateSubmissionBody = {
  exerciseId: ID,
  exerciseLanguageId: "lang",
  sourceSnapshot: [{ path: "main.py", content: "print(1)" }],
};

describe("submissions api contracts", () => {
  let http: ReturnType<typeof mockHttp> | undefined;
  afterEach(() => http?.restore());

  it("submits files to the backend with an idempotency key", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 201,
      data: { success: true, data: { id: "s1" } },
    }));

    const response = await submissionsApi.create(body, {
      idempotencyKey: "key-1",
    });

    expect(response.data.id).toBe("s1");
    expect(http.calls[0].method).toBe("post");
    expect(http.calls[0].url).toBe("/submissions");
    expect(JSON.parse(http.calls[0].data)).toEqual(body);
    expect(http.calls[0].headers["Idempotency-Key"]).toBe("key-1");
  });

  it("retries a failed submit with the same key, so it can't submit twice", async () => {
    let attempt = 0;
    http = mockHttp(axiosInstance, () =>
      ++attempt === 1
        ? { status: 503, data: { error: { code: "X", message: "Down" } } }
        : { status: 201, data: { success: true, data: { id: "s1" } } },
    );

    await submissionsApi.create(body, {
      idempotencyKey: "key-2",
      silent: true,
    });

    expect(http.calls).toHaveLength(2);
    expect(http.calls.map((c) => c.headers["Idempotency-Key"])).toEqual([
      "key-2",
      "key-2",
    ]);
  });

  it("passes on the backend's reasons for refusing a submission", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 400,
      data: {
        error: {
          code: "BAD_REQUEST",
          message: "Request validation failed",
          statusCode: 400,
          details: [{ message: "Entry point main.py is missing" }],
        },
      },
    }));

    await expect(
      submissionsApi.create(body, { idempotencyKey: "k", silent: true }),
    ).rejects.toMatchObject({
      statusCode: 400,
      details: [{ message: "Entry point main.py is missing" }],
    });
  });

  it("reads, cancels and lists the results of one attempt", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 200,
      data: { success: true, data: {} },
    }));

    await submissionsApi.get(ID);
    await submissionsApi.cancel(ID);
    await submissionsApi.results(ID);
    await submissionsApi.result(ID, "r1");

    expect(http.calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      `get /submissions/${ID}`,
      `post /submissions/${ID}/cancel`,
      `get /submissions/${ID}/results`,
      `get /submissions/${ID}/results/r1`,
    ]);
  });
});
