import axiosInstance, { publicApi } from "../axios";

const url = "/auth";

export default {
  /** The signed-in user, resolved by the backend from the bearer token. */
  me: async (): Promise<ServerResponse<IUser>> => {
    const { data } = await axiosInstance.get<ServerResponse<IUser>>(
      `${url}/me`,
    );
    return data;
  },

  /**
   * Exchanges credentials for a session through the SixCode platform. `publicApi`
   * because no token exists yet, and a wrong password must not end a session.
   */
  login: async (
    payload: LoginPayload,
  ): Promise<ServerResponse<LoginResult>> => {
    const { data } = await publicApi.post<ServerResponse<LoginResult>>(
      `${url}/login`,
      payload,
    );
    return data;
  },
};
