import { describe, expect, it } from "vitest";
import { exerciseFile } from "@/test/exercise";
import {
  canCancelSubmission,
  isSubmissionInProgress,
  submissionPollDelay,
  submissionSnapshot,
  submissionStatus,
} from "./submission";

describe("submission helpers", () => {
  it("never reads a platform failure as a wrong answer", () => {
    expect(submissionStatus("failed")).toEqual({
      tone: "warning",
      label: "Couldn't be checked",
    });
    expect(submissionStatus("rejected").tone).toBe("error");
  });

  it("knows which statuses the backend still moves on", () => {
    expect(isSubmissionInProgress("queued")).toBe(true);
    expect(isSubmissionInProgress("assessing")).toBe(true);
    expect(isSubmissionInProgress("awaiting_review")).toBe(false);
    expect(isSubmissionInProgress("accepted")).toBe(false);
  });

  it("allows cancelling only before execution finishes", () => {
    expect(canCancelSubmission("running")).toBe(true);
    expect(canCancelSubmission("executed")).toBe(false);
  });

  it("polls quickly at first, then every 5 seconds", () => {
    expect(submissionPollDelay(0)).toBe(1000);
    expect(submissionPollDelay(1)).toBe(1500);
    expect(submissionPollDelay(20)).toBe(5000);
  });

  it("snapshots every workspace file with the learner's edits", () => {
    const files = [
      exerciseFile("main.py", { isEntryPoint: true }),
      exerciseFile("data.txt", { isReadOnly: true }),
    ];
    const drafts: Record<string, string> = { "main.py": "print(1)" };

    expect(submissionSnapshot(files, (path) => drafts[path])).toEqual([
      { path: "main.py", content: "print(1)" },
      { path: "data.txt", content: "// data.txt" },
    ]);
  });
});
