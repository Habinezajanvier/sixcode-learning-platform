import { QueryClient } from "@tanstack/react-query";
import { isAppError } from "@/app/lib/api/axios";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
      retry: (failureCount, error) => {
        // The request layer already retried transient failures; bad-request, auth and missing-row failures never resolve on their own.
        if (
          isAppError(error) &&
          [400, 401, 403, 404].includes(error.statusCode)
        )
          return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});
