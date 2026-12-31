import axiosInstance, { isAppError } from "../axios";
import type { RequestOptions } from "../request";

const url = "/contests";

export default {
  /** One page of the contests the learner may see: public ones and those they joined. */
  list: async (
    params: ContestQuery = {},
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IContest>> => {
    const { data } = await axiosInstance.get<PaginatedResult<IContest>>(url, {
      params,
      ...options,
    });
    return data;
  },

  /** One contest; its exercises are included once it has started. */
  get: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IContestDetail>> => {
    const { data } = await axiosInstance.get<ServerResponse<IContestDetail>>(
      `${url}/${id}`,
      options,
    );
    return data;
  },

  /** The learner's registration, or `null` when they haven't registered (a 404). */
  registration: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<IContestRegistration | null> => {
    try {
      const { data } = await axiosInstance.get<
        ServerResponse<IContestRegistration>
      >(`${url}/${id}/registration`, options);
      return data.data;
    } catch (error) {
      if (isAppError(error) && error.statusCode === 404) return null;
      throw error;
    }
  },
};
