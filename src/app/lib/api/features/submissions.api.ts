import axiosInstance from "../axios";
import type { RequestOptions } from "../request";

const url = "/submissions";

export interface SubmitOptions extends RequestOptions {
  /**
   * Repeating a request with the same key returns the original submission, so a
   * retried request can never submit twice.
   */
  idempotencyKey: string;
}

// Every route is scoped to the signed-in learner by the bearer token. Code is only
// ever executed by the backend, which picks the execution provider itself.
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

  /** Submits files for assessment; they execute asynchronously, so poll `get` for progress. */
  create: async (
    body: CreateSubmissionBody,
    { idempotencyKey, ...options }: SubmitOptions,
  ): Promise<ServerResponse<ISubmissionDetail>> => {
    const { data } = await axiosInstance.post<
      ServerResponse<ISubmissionDetail>
    >(url, body, {
      ...options,
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return data;
  },

  /** One attempt, with its execution's status and current assessment. */
  get: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ISubmissionDetail>> => {
    const { data } = await axiosInstance.get<ServerResponse<ISubmissionDetail>>(
      `${url}/${id}`,
      options,
    );
    return data;
  },

  /** Stops an attempt that hasn't finished executing; a 409 means it already has. */
  cancel: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<{ id: string; status: SubmissionStatus }>> => {
    const { data } = await axiosInstance.post<
      ServerResponse<{ id: string; status: SubmissionStatus }>
    >(`${url}/${id}/cancel`, undefined, options);
    return data;
  },

  /** Every assessment of an attempt, oldest first; re-assessments never replace earlier rows. */
  results: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IAssessmentResultSummary[]>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IAssessmentResultSummary[]>
    >(`${url}/${id}/results`, options);
    return data;
  },

  /** One earlier assessment of an attempt, in full. */
  result: async (
    id: string,
    resultId: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IAssessmentFeedback>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IAssessmentFeedback>
    >(`${url}/${id}/results/${resultId}`, options);
    return data;
  },
};
