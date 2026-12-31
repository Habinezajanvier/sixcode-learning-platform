import { useLearningPath } from "@/app/hooks/learning.hooks";
import { useEnrollments } from "@/app/hooks/progress.hooks";
import { isEnrolled } from "@/app/lib/progress";

/**
 * Who may register, from the contest's learning path. The backend checks this again
 * when the learner registers; this only tells them beforehand.
 */
export function ContestEligibility({
  learningPathId,
}: {
  learningPathId: string | null;
}) {
  const { data: enrollments } = useEnrollments();
  const { data: path } = useLearningPath(learningPathId ?? undefined);
  if (!learningPathId) return <>Open to every learner</>;

  const enrollment = enrollments?.find(
    (e) => e.learningPathId === learningPathId,
  );
  const title = enrollment?.learningPath.title ?? path?.title;
  const name = title ? `“${title}”` : "its learning path";
  if (isEnrolled(enrollment)) return <>You’re eligible: enrolled in {name}</>;
  return <>Learners enrolled in {name}</>;
}
