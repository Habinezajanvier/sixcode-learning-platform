import axiosInstance, { isAppError } from "../axios";
import type { RequestOptions } from "../request";
import type { SubmitOptions } from "./submissions.api";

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

  /**
   * A contest exercise with its files, whatever the exercise's own visibility. Only
   * registered participants get it, and only once the contest has started.
   */
  exercise: async (
    id: string,
    contestExerciseId: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IContestExerciseDetail>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IContestExerciseDetail>
    >(`${url}/${id}/exercises/${contestExerciseId}`, options);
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

  /**
   * Registers the learner. The backend decides everything — window, eligibility,
   * places, invite code — and says why when it refuses.
   */
  register: async (
    id: string,
    inviteCode?: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IContestRegistration>> => {
    const { data } = await axiosInstance.post<
      ServerResponse<IContestRegistration>
    >(`${url}/${id}/registration`, inviteCode ? { inviteCode } : {}, options);
    return data;
  },

  /** Withdraws a registration, allowed until the learner first submits. */
  withdraw: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${url}/${id}/registration`);
  },

  /** The contest an invite code opens; a 404 means no listed contest has it. */
  invitation: async (
    code: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IContestDetail>> => {
    const { data } = await axiosInstance.get<ServerResponse<IContestDetail>>(
      `${url}/invitations/${encodeURIComponent(code)}`,
      options,
    );
    return data;
  },

  /** Submits files for a contest exercise; the backend checks the time, limit and registration. */
  submit: async (
    id: string,
    body: CreateContestSubmissionBody,
    { idempotencyKey, ...options }: SubmitOptions,
  ): Promise<ServerResponse<IContestSubmission>> => {
    const { data } = await axiosInstance.post<
      ServerResponse<IContestSubmission>
    >(`${url}/${id}/submissions`, body, {
      ...options,
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return data;
  },

  /** One page of the learner's own submissions to a contest, newest first. */
  submissions: async (
    id: string,
    params: ContestSubmissionQuery = {},
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IContestSubmission>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<IContestSubmission>
    >(`${url}/${id}/submissions`, { params, ...options });
    return data;
  },

  /** The standings the learner may see, and always their own. */
  leaderboard: async (
    id: string,
    params: Pick<ListQuery, "page" | "limit"> = {},
    options: RequestOptions = {},
  ): Promise<ServerResponse<IContestLeaderboard>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IContestLeaderboard>
    >(`${url}/${id}/leaderboard`, { params, ...options });
    return data;
  },
};
