import axiosInstance from "../axios";
import { resource } from "../resource";
import { fetchAllPages, MAX_PAGE_SIZE, type RequestOptions } from "../request";

/** Execution and assessment profiles, as authors choose them (`academy` permission). */
export default {
  /** Creates, changes and deletes execution profiles; a profile in use can't be deleted. */
  execution: resource<IExecutionProfile, ExecutionProfileBody>(
    "/execution-profiles",
  ),

  /** One page of execution profiles, for the management list. */
  executionProfilePage: async (
    query: ExecutionProfileQuery,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IExecutionProfile>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<IExecutionProfile>
    >("/execution-profiles", { params: query, ...options });
    return data;
  },

  /** One execution profile with its limits. */
  executionProfile: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IExecutionProfile>> => {
    const { data } = await axiosInstance.get<ServerResponse<IExecutionProfile>>(
      `/execution-profiles/${id}`,
      options,
    );
    return data;
  },

  /** Every execution profile, by name. */
  executionProfiles: (
    options: RequestOptions = {},
  ): Promise<IExecutionProfileOption[]> =>
    fetchAllPages(async (page) => {
      const { data } = await axiosInstance.get<
        PaginatedResult<IExecutionProfileOption>
      >("/execution-profiles", {
        params: {
          page,
          limit: MAX_PAGE_SIZE,
          orderBy: "name",
          orderType: "asc",
        },
        ...options,
      });
      return data;
    }),

  /** Every assessment profile, by name. */
  assessmentProfiles: (
    options: RequestOptions = {},
  ): Promise<IAssessmentProfileOption[]> =>
    fetchAllPages(async (page) => {
      const { data } = await axiosInstance.get<
        PaginatedResult<IAssessmentProfileOption>
      >("/assessment-profiles", {
        params: {
          page,
          limit: MAX_PAGE_SIZE,
          orderBy: "name",
          orderType: "asc",
        },
        ...options,
      });
      return data;
    }),

  /** Creates, changes and deletes assessment profiles; one in use or with history is kept. */
  assessment: resource<IAssessmentProfile, AssessmentProfileBody>(
    "/assessment-profiles",
  ),

  /** One page of assessment profiles, for the management list. */
  assessmentProfilePage: async (
    query: AssessmentProfileQuery,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IAssessmentProfile>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<IAssessmentProfile>
    >("/assessment-profiles", { params: query, ...options });
    return data;
  },

  /** One assessment profile with its rules. */
  assessmentProfile: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IAssessmentProfile>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IAssessmentProfile>
    >(`/assessment-profiles/${id}`, options);
    return data;
  },

  /** An assessment profile's newest versions, newest first. */
  assessmentVersions: async (
    id: string,
    limit: number,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IAssessmentProfileVersion>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<IAssessmentProfileVersion>
    >(`/assessment-profiles/${id}/versions`, {
      params: { page: 1, limit, orderBy: "version", orderType: "desc" },
      ...options,
    });
    return data;
  },

  /** The profile an exercise is graded by, its overrides and the rules they resolve to. */
  exerciseAssessment: async (
    exerciseId: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IExerciseAssessment>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IExerciseAssessment>
    >(`/exercises/${exerciseId}/assessment`, options);
    return data;
  },
};
