import { useQuery } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { queryKeys } from "@/app/lib/queryKeys";

const keys = queryKeys.dashboard;

/** Courses the learner opened recently. Sample data until the backend serves it. */
export function useRecentCourses() {
  return useQuery({
    queryKey: keys.recentCourses(),
    queryFn: ({ signal }) =>
      api.dashboard.recentCourses(queryRequest({ signal })),
    select: (res) => res.data,
  });
}

/** Suggested next steps. Sample data until the backend serves it. */
export function useRecommendations() {
  return useQuery({
    queryKey: keys.recommendations(),
    queryFn: ({ signal }) =>
      api.dashboard.recommendations(queryRequest({ signal })),
    select: (res) => res.data,
  });
}
