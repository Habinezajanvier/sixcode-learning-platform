import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { isAppError } from "@/app/lib/api/axios";
import { queryKeys } from "@/app/lib/queryKeys";
import { useAuth } from "@/app/context/auth";
import { useNotification } from "@/app/context/notificationContext";
import { useReportError } from "@/app/hooks/error.hooks";

/** The signed-in user's profile, fetched fresh from the backend. */
export function useProfile(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => api.auth.me(),
    enabled,
  });
}

// Raised by `AuthContext`, not the request layer.
const LOGIN_OUTCOMES = new Set<unknown>(["EMAIL_NOT_VERIFIED", "INVALID_USER"]);

/**
 * Signs the user in and persists the session through `AuthContext`. Request failures
 * are already toasted by `NotificationProvider`; only the outcomes that
 * arrive as a successful response are reported here.
 */
export function useLogin(onSuccess?: (user: IUser) => void) {
  const { login } = useAuth();
  const { notify } = useNotification();
  const reportError = useReportError();

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (user) => {
      notify(`Welcome back, ${user.name}!`, "success");
      onSuccess?.(user);
    },
    onError: (error) => {
      if (isAppError(error) && LOGIN_OUTCOMES.has(error.code))
        reportError(error);
    },
  });
}
