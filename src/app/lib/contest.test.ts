import { describe, expect, it } from "vitest";
import {
  contestDuration,
  contestEntryStatus,
  exerciseStanding,
  formatCountdown,
  exercisePointsText,
  latePolicyText,
  leaderboardText,
  submissionLimitText,
  contestStatus,
  participantStatus,
  registrationPeriod,
} from "./contest";
import { formatMinutes } from "./format";

describe("contest wording", () => {
  it("names each status as the backend sets it", () => {
    expect(contestStatus("published")).toEqual({
      tone: "info",
      label: "Registration open",
    });
    expect(contestStatus("active").label).toBe("Live");
    expect(contestStatus("cancelled").tone).toBe("warning");
    expect(participantStatus("disqualified").tone).toBe("error");
  });

  it("prefers each participant's own time limit to the window", () => {
    expect(
      contestDuration({
        durationMinutes: 90,
        startAt: "2027-01-01T10:00:00Z",
        endAt: "2027-01-04T10:00:00Z",
      }),
    ).toBe("1 h 30 min each, from the start or from registering, if later");
    expect(
      contestDuration({
        durationMinutes: null,
        startAt: "2027-01-01T10:00:00Z",
        endAt: "2027-01-04T10:00:00Z",
      }),
    ).toBe("3 days, start to end");
  });

  it("closes registration when the contest ends unless set earlier", () => {
    const endAt = "2027-01-04T10:00:00Z";
    expect(
      registrationPeriod({
        registrationStartAt: null,
        registrationEndAt: null,
        endAt,
      }),
    ).toMatch(/^Until Jan 4, 2027/);
    expect(
      registrationPeriod({
        registrationStartAt: "2026-12-20T10:00:00Z",
        registrationEndAt: "2026-12-30T10:00:00Z",
        endAt,
      }),
    ).toMatch(/^Dec 20, 2026.* – Dec 30, 2026/);
  });

  it("formats lengths of time", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(120)).toBe("2 h");
    expect(formatMinutes(1440)).toBe("1 day");
  });
});

describe("contest rules wording", () => {
  it("states the submission limit and late policy", () => {
    expect(submissionLimitText(null)).toBe("No limit on submissions.");
    expect(submissionLimitText(5)).toMatch(/^Up to 5 submissions per exercise/);
    expect(latePolicyText("accept_unscored")).toMatch(/kept but not scored/);
    expect(latePolicyText("reject")).toMatch(/not accepted/);
  });

  it("says who sees the standings", () => {
    expect(leaderboardText("after_end")).toMatch(/once it ends/);
    expect(leaderboardText("hidden")).toBe("Only your own standing is shown.");
  });

  it("shows an exercise's points with its weight", () => {
    expect(exercisePointsText({ maximumScore: 100, scoringWeight: 1 })).toBe(
      "100 points",
    );
    expect(exercisePointsText({ maximumScore: 150, scoringWeight: 2 })).toBe(
      "150 points × 2",
    );
  });
});

describe("contest workspace wording", () => {
  it("formats the time left", () => {
    expect(formatCountdown(3_909_000)).toBe("1:05:09");
    expect(formatCountdown(247_000)).toBe("4:07");
    expect(formatCountdown(-5)).toBe("0:00");
  });

  it("reads an entry's status and the learner's points as the backend gives them", () => {
    expect(contestEntryStatus("unscored").label).toBe("Late, not scored");
    const standing = {
      exercises: [
        { contestExerciseId: "a", score: 40, attempts: 2, achievedAt: null },
      ],
    } as IContestStanding;
    expect(exerciseStanding(standing, "a")?.score).toBe(40);
    expect(exerciseStanding(standing, "b")).toBeUndefined();
  });
});
