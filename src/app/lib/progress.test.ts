import { describe, expect, it } from "vitest";
import {
  progressStatus,
  enrollmentStatus,
  isEnrolled,
  lessonStatus,
  nextCourse,
} from "./progress";

const enrollment = (status: EnrollmentStatus) => ({ status }) as IEnrollment;
const summary = (percentage: number) => ({ percentage }) as IProgressSummary;
const course = (courseId: string, percentage: number) => ({
  ...summary(percentage),
  courseId,
  title: courseId,
});

describe("enrollmentStatus", () => {
  it("names each state in words", () => {
    expect(enrollmentStatus(enrollment("active")).label).toBe("Enrolled");
    expect(enrollmentStatus(enrollment("completed")).label).toBe("Completed");
    expect(enrollmentStatus(enrollment("dropped")).label).toBe("Not enrolled");
    expect(enrollmentStatus(null).label).toBe("Not enrolled");
  });
});

describe("isEnrolled", () => {
  it("counts active and completed enrollments, not dropped ones", () => {
    expect(isEnrolled(enrollment("active"))).toBe(true);
    expect(isEnrolled(enrollment("completed"))).toBe(true);
    expect(isEnrolled(enrollment("dropped"))).toBe(false);
    expect(isEnrolled(undefined)).toBe(false);
  });
});

describe("progressStatus", () => {
  it("reads the backend percentage", () => {
    expect(progressStatus(summary(0)).label).toBe("Not started");
    expect(progressStatus(summary(40)).label).toBe("In progress");
    expect(progressStatus(summary(100)).label).toBe("Completed");
  });
});

describe("lessonStatus", () => {
  it("treats a lesson without a progress row as not started", () => {
    expect(lessonStatus(undefined).label).toBe("Not started");
    expect(lessonStatus("in_progress").label).toBe("In progress");
    expect(lessonStatus("completed").label).toBe("Completed");
  });
});

describe("nextCourse", () => {
  it("returns the first unfinished course in path order", () => {
    const progress = {
      courses: [course("a", 100), course("b", 0), course("c", 50)],
    } as ILearningPathProgress;
    expect(nextCourse(progress)?.courseId).toBe("b");
  });

  it("returns undefined once every course is done", () => {
    const progress = { courses: [course("a", 100)] } as ILearningPathProgress;
    expect(nextCourse(progress)).toBeUndefined();
  });
});
