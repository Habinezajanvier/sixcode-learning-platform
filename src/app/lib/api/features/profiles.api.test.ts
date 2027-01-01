import { afterEach, describe, expect, it } from "vitest";
import { mockHttp } from "@/test/http";
import axiosInstance from "../axios";
import profilesApi from "./profiles.api";

const ID = "6f1c2b9e-1f0a-4c8e-9d3b-2a7e5c4b1d00";
const hiddenTest = {
  id: "t1",
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
  assessmentProfileId: ID,
  title: "Large input",
  description: null,
  testType: "output",
  input: "999",
  expectedOutput: "SECRET-ANSWER",
  invocation: null,
  expectedResult: null,
  comparison: null,
  isHidden: true,
  isEnabled: true,
  weight: 1,
  position: 0,
  timeLimit: null,
  memoryLimit: null,
  configuration: { graderHost: "internal" },
};
const profileResponse = {
  status: 200,
  data: {
    success: true,
    data: { id: ID, name: "Stdout", testCases: [hiddenTest] },
  },
};

describe("profiles api: hidden test protection", () => {
  let http: ReturnType<typeof mockHttp> | undefined;
  afterEach(() => http?.restore());

  it("drops the test cases from a profile read for its rules", async () => {
    http = mockHttp(axiosInstance, () => profileResponse);

    const { data } = await profilesApi.assessmentProfile(ID);

    expect(http.calls[0].url).toBe(`/assessment-profiles/${ID}`);
    expect(data).toEqual({ id: ID, name: "Stdout" });
    expect(JSON.stringify(data)).not.toContain("SECRET-ANSWER");
  });

  it("keeps only the typed fields of each test case", async () => {
    http = mockHttp(axiosInstance, () => profileResponse);

    const [test] = await profilesApi.testCases(ID);

    expect(test.expectedOutput).toBe("SECRET-ANSWER");
    expect(test).not.toHaveProperty("configuration");
  });

  it("saves the whole order of the test cases at once", async () => {
    http = mockHttp(axiosInstance, () => ({ status: 200, data: {} }));

    await profilesApi.reorderTestCases(ID, ["b", "a"]);

    expect(http.calls[0]).toMatchObject({
      method: "put",
      url: `/assessment-profiles/${ID}/test-cases/order`,
    });
    expect(JSON.parse(http.calls[0].data as string)).toEqual({
      testCaseIds: ["b", "a"],
    });
  });
});
