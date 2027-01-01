import axiosInstance from "../axios";
import type { RequestOptions } from "../request";
import { resource } from "../resource";

const url = "/contests";

const post = async (
  path: string,
  body: unknown = {},
  options: RequestOptions = {},
): Promise<ServerResponse<IManagedContest>> => {
  const { data } = await axiosInstance.post<ServerResponse<IManagedContest>>(
    path,
    body,
    options,
  );
  return data;
};

/** Contest authoring (`academy` permission): the backend decides every transition. */
export default {
  /** Creates (always as a draft), changes (drafts only) and deletes (draft or cancelled). */
  contests: resource<IManagedContest, ContestBody>(url),

  /** One page of contests, drafts included. */
  list: async (
    query: ManagedContestQuery,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IContest>> => {
    const { data } = await axiosInstance.get<PaginatedResult<IContest>>(url, {
      params: query,
      ...options,
    });
    return data;
  },

  /** One contest with its exercises and invite code, whatever its status. */
  get: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IManagedContest>> => {
    const { data } = await axiosInstance.get<ServerResponse<IManagedContest>>(
      `${url}/${id}`,
      options,
    );
    return data;
  },

  publish: (id: string, options?: RequestOptions) =>
    post(`${url}/${id}/publish`, {}, options),
  unpublish: (id: string, options?: RequestOptions) =>
    post(`${url}/${id}/unpublish`, {}, options),
  cancel: (id: string, reason: string, options?: RequestOptions) =>
    post(`${url}/${id}/cancel`, reason ? { reason } : {}, options),

  /** A new invite code for a private contest; the old one stops working. */
  rotateInviteCode: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<{ inviteCode: string }>> => {
    const { data } = await axiosInstance.post<
      ServerResponse<{ inviteCode: string }>
    >(`${url}/${id}/invite-code`, {}, options);
    return data;
  },

  /** One page of a contest's participants, oldest registration first. */
  participants: async (
    id: string,
    query: ContestParticipantQuery,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IContestParticipant>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<IContestParticipant>
    >(`${url}/${id}/participants`, {
      params: { orderType: "asc", ...query },
      ...options,
    });
    return data;
  },

  /** Disqualifies a registered participant; the backend re-ranks the contest. */
  disqualify: async (
    id: string,
    participantId: string,
    reason: string,
    options: RequestOptions = {},
  ): Promise<void> => {
    await axiosInstance.post(
      `${url}/${id}/participants/${participantId}/disqualify`,
      { reason },
      options,
    );
  },

  /** Restores a disqualified participant; the backend re-ranks the contest. */
  reinstate: async (
    id: string,
    participantId: string,
    options: RequestOptions = {},
  ): Promise<void> => {
    await axiosInstance.post(
      `${url}/${id}/participants/${participantId}/reinstate`,
      {},
      options,
    );
  },

  /** One page of the contest's history, newest first. */
  events: async (
    id: string,
    query: Pick<ListQuery, "page" | "limit">,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IContestEvent>> => {
    const { data } = await axiosInstance.get<PaginatedResult<IContestEvent>>(
      `${url}/${id}/events`,
      { params: query, ...options },
    );
    return data;
  },

  /** One draft contest's exercises. */
  exercises: (contestId: string) =>
    resource<
      IManagedContestExercise,
      ContestExerciseBody,
      Omit<Partial<ContestExerciseBody>, "exerciseId">
    >(`${url}/${contestId}/exercises`),
};
