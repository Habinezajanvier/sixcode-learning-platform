import { describe, expect, it } from "vitest";
import {
  contestActions,
  contestBody,
  contestFormValues,
  contestReadiness,
  fromLocalInput,
  toLocalInput,
} from "./contestForm";
import { contestSchema } from "./zod-schema";

const paths = (r: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  r.error?.issues.map((i) => i.path.join(".")) ?? [];

describe("contest form", () => {
  it("round-trips times through datetime-local in the device's zone", () => {
    const iso = new Date(2027, 2, 4, 9, 30).toISOString();
    expect(toLocalInput(iso)).toBe("2027-03-04T09:30");
    expect(fromLocalInput("2027-03-04T09:30")).toBe(iso);
    expect(fromLocalInput("")).toBeNull();
  });

  it("starts from the backend's defaults and sends cleared settings as null", () => {
    const values = {
      ...contestFormValues(),
      title: "Spring cup",
      startAt: "2027-03-04T09:00",
      endAt: "2027-03-04T12:00",
    };
    expect(values).toMatchObject({
      visibility: "public",
      lateSubmissionPolicy: "accept_unscored",
      leaderboardVisibility: "live",
      scoringStrategy: "best_submission",
    });
    expect(contestBody(values)).toMatchObject({
      registrationStartAt: null,
      registrationEndAt: null,
      durationMinutes: null,
      maxParticipants: null,
      submissionLimit: null,
      learningPathId: null,
    });
  });

  it("checks the schedule as the backend does", () => {
    const base = {
      ...contestFormValues(),
      title: "Cup",
      startAt: "2027-03-04T09:00",
      endAt: "2027-03-04T12:00",
    };
    expect(paths(contestSchema.safeParse(base))).toEqual([]);
    expect(
      paths(contestSchema.safeParse({ ...base, endAt: "2027-03-04T08:00" })),
    ).toEqual(["endAt"]);
    expect(
      paths(
        contestSchema.safeParse({
          ...base,
          registrationStartAt: "2027-03-03T10:00",
          registrationEndAt: "2027-03-03T09:00",
        }),
      ),
    ).toEqual(["registrationEndAt"]);
    expect(
      paths(
        contestSchema.safeParse({
          ...base,
          registrationEndAt: "2027-03-05T09:00",
        }),
      ),
    ).toEqual(["registrationEndAt"]);
    expect(
      paths(contestSchema.safeParse({ ...base, durationMinutes: "181" })),
    ).toEqual(["durationMinutes"]);
    expect(
      paths(contestSchema.safeParse({ ...base, durationMinutes: "180" })),
    ).toEqual([]);
  });

  it("offers the lifecycle moves each status allows", () => {
    expect(contestActions("draft")).toEqual(["publish", "cancel", "delete"]);
    expect(contestActions("scheduled")).toEqual(["unpublish", "cancel"]);
    expect(contestActions("active")).toEqual([]);
    expect(contestActions("cancelled")).toEqual(["delete"]);
  });

  it("warns what would stop publishing", () => {
    const contest = (exercises: object[]) =>
      ({ exercises }) as unknown as IManagedContest;
    expect(contestReadiness(contest([]))).toEqual([
      "Add at least one exercise before publishing.",
    ]);
    expect(
      contestReadiness(
        contest([
          {
            exercise: {
              title: "Sum",
              status: "draft",
              assessmentProfileId: null,
            },
          },
        ]),
      ),
    ).toEqual(['"Sum" isn\'t published.', '"Sum" has no assessment profile.']);
    const ready = contest([
      {
        exercise: {
          id: "e1",
          title: "Sum",
          status: "published",
          assessmentProfileId: "a1",
        },
      },
    ]);
    expect(contestReadiness(ready)).toEqual([]);
    expect(contestReadiness(ready, { e1: 0 })).toEqual([
      '"Sum" has no language.',
    ]);
    expect(contestReadiness(ready, { e1: 2 })).toEqual([]);
  });
});
