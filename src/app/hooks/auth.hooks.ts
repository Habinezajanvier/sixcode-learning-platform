import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { isAppError } from "@/app/lib/api/axios";
import { queryKeys } from "@/app/lib/queryKeys";
import { useAuth } from "@/app/context/authContext";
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

/**
 * Signs the user in and persists the session through `AuthContext`. Request failures
 * are already toasted by `NotificationProvider`; only the unverified-email outcome,
 * which arrives as a successful response, is reported here.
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
      if (isAppError(error) && error.code === "EMAIL_NOT_VERIFIED")
        reportError(error);
    },
  });
}
