import { useCallback } from "react";
import { useNotification } from "@/app/context/notificationContext";

/**
 * Reports an `AppError` as an error toast.
 *
 * Only for failures the request layer does not raise itself — `api:error` is already
 * toasted centrally, so calling this in a mutation's `onError` would toast twice.
 */
export function useReportError() {
  const { notify } = useNotification();

  return useCallback(
    (error: AppError) =>
      notify({ title: error.code, description: error.message }, "error"),
    [notify],
  );
}
