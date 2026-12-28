import axiosInstance from "../axios";
import type { RequestOptions } from "../request";

const url = "/submissions";

// Every route is scoped to the signed-in learner by the bearer token.
export default {
  /** The learner's attempts, newest first; filter by exercise for one exercise's history. */
  list: async (
    params: SubmissionQuery = {},
    options: RequestOptions = {},
  ): Promise<PaginatedResult<ISubmissionSummary>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<ISubmissionSummary>
    >(url, { params, ...options });
    return data;
  },
};
