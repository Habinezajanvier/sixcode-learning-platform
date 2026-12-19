import axiosInstance, { publicApi } from "../axios";

const url = "/auth";

export default {
  /** The signed-in user, read fresh from the backend rather than from storage. */
  me: async (): Promise<ServerResponse<IUser>> => {
    const { data } = await axiosInstance.get<ServerResponse<IUser>>(
      `${url}/me`,
    );
    return data;
  },

  /** Exchanges credentials for a session. `publicApi` because no token exists yet. */
  login: async (
    payload: LoginPayload,
  ): Promise<ServerResponse<IAuthSession>> => {
    const { data } = await publicApi.post<ServerResponse<IAuthSession>>(
      `${url}/login`,
      payload,
    );
    return data;
  },

  /**
   * Trades the refresh token for a fresh pair. `publicApi` because the access token it
   * replaces may already be stale — and because the private instance runs this same
   * exchange inside its own 401 handler, which calling it from there would re-enter.
   */
  refresh: async (payload: RefreshPayload): Promise<RefreshResponse> => {
    const { data } = await publicApi.post<RefreshResponse>(
      `${url}/refresh`,
      payload,
    );
    return data;
  },
};
