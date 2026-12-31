import { Link } from "react-router";
import { Alert } from "@/app/components/ui/alert";
import { isAppError } from "@/app/lib/api/axios";
import { learnPaths } from "@/app/lib/learning";

interface RegistrationErrorProps {
  error: unknown;
  learningPathId: string | null;
}

/** Why the backend refused a registration, in its own words, with a next step where one helps. */
export function RegistrationError({
  error,
  learningPathId,
}: RegistrationErrorProps) {
  const known = isAppError(error);
  const status = known ? error.statusCode : 0;
  const message = known
    ? error.message
    : "Couldn't register. Check your connection and try again.";

  return (
    <Alert variant="error" title="Registration didn't go through">
      <p>{message}</p>
      {status === 403 && learningPathId && (
        <p className="mt-1">
          <Link
            to={learnPaths.path(learningPathId)}
            className="font-medium underline"
          >
            Open the learning path
          </Link>{" "}
          to enrol, then register again.
        </p>
      )}
      {status === 429 && (
        <p className="mt-1">Wait a minute before trying again.</p>
      )}
    </Alert>
  );
}
