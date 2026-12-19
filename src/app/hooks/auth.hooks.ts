import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryKeys } from "@/app/lib/queryKeys";
import { useAuth } from "@/app/context/authContext";
import { useNotification } from "@/app/context/notificationContext";

/** The signed-in user's profile, fetched fresh from the backend. */
export function useProfile(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => api.auth.me(),
    enabled,
  });
}

/**
 * Signs the user in and persists the session through `AuthContext`.
 * Failures are already toasted by `NotificationProvider`, so there is no `onError`.
 */
export function useLogin(onSuccess?: (user: IUser) => void) {
  const { login } = useAuth();
  const { notify } = useNotification();

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (user) => {
      notify(`Welcome back, ${user.firstName}!`, "success");
      onSuccess?.(user);
    },
  });
}
