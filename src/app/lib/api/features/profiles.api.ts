import axiosInstance from "../axios";
import { fetchAllPages, MAX_PAGE_SIZE, type RequestOptions } from "../request";

/** Execution and assessment profiles, as authors choose them (`academy` permission). */
export default {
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

  /** An assessment profile's versions, newest first. */
  assessmentVersions: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IAssessmentProfileVersion>> => {
    const { data } = await axiosInstance.get<
      PaginatedResult<IAssessmentProfileVersion>
    >(`/assessment-profiles/${id}/versions`, {
      params: { page: 1, limit: 5, orderBy: "version", orderType: "desc" },
      ...options,
    });
    return data;
  },
};
