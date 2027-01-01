import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";
import { positionUpdates } from "@/app/lib/reorder";

const keys = queryKeys.learning;

interface Content {
  paths: { entity: ILearningPath; body: LearningPathBody };
  courses: { entity: ICourse; body: CourseBody };
  modules: { entity: IModule; body: ModuleBody };
  lessons: { entity: ILesson; body: LessonBody };
  exercises: { entity: IManagedExercise; body: ExerciseBody };
}
type Kind = keyof Content;
type Body<K extends Kind> = Content[K]["body"];

interface Writer<K extends Kind> {
  create(body: Body<K>): Promise<ServerResponse<Content[K]["entity"]>>;
  update(
    id: string,
    body: Partial<Body<K>>,
  ): Promise<ServerResponse<Content[K]["entity"]>>;
  remove(id: string): Promise<void>;
}

/** One kind's endpoints, typed by kind; indexing `api.content` alone loses the link. */
const writer = <K extends Kind>(kind: K) =>
  api.content[kind] as unknown as Writer<K>;

/** A learning path with every course, whatever its status, for editing. */
export function useManagedPath(id: string | undefined) {
  return useQuery({
    queryKey: keys.path(id ?? ""),
    queryFn: ({ signal }) =>
      api.learning.learningPath(id!, queryRequest({ signal })),
    // The endpoint embeds the path's courses; the learner screens don't read them.
    select: (res) => res.data as ILearningPathDetail,
    enabled: isUuid(id),
  });
}

/** Every lesson of a module, in order. */
export function useModuleLessons(moduleId: string | undefined) {
  return useQuery({
    queryKey: keys.moduleLessons(moduleId ?? ""),
    queryFn: ({ signal }) =>
      api.learning.moduleLessons(moduleId!, queryRequest({ signal })),
    enabled: isUuid(moduleId),
  });
}

/** A module's exercises, which an interactive lesson of the module may open. */
export function useModuleExercises(moduleId: string | undefined) {
  const query: ExerciseQuery = {
    moduleId,
    limit: 100,
    orderBy: "position",
    orderType: "asc",
  };
  return useQuery({
    queryKey: keys.exercises(query),
    queryFn: ({ signal }) =>
      api.learning.exercises(query, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(moduleId),
  });
}

/** A write to learning content; afterwards, everything a learner or author reads of it refetches. */
export function useContentMutation<TVars, TResult>(
  mutationFn: (vars: TVars) => Promise<TResult>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: keys.all() }),
        client.invalidateQueries({ queryKey: queryKeys.progress.all() }),
        client.invalidateQueries({ queryKey: queryKeys.dashboard.all() }),
      ]),
  });
}

/** Creates a path, course, module or lesson. */
export function useCreateContent<K extends Kind>(kind: K) {
  return useContentMutation((body: Body<K>) => writer(kind).create(body));
}

/** Changes part of a path, course, module or lesson. */
export function useUpdateContent<K extends Kind>(kind: K) {
  return useContentMutation(
    ({ id, body }: { id: string; body: Partial<Body<K>> }) =>
      writer(kind).update(id, body),
  );
}

/** Deletes a path, course, module or lesson with everything under it. */
export function useDeleteContent(kind: Kind) {
  return useContentMutation((id: string) => writer(kind).remove(id));
}

/**
 * Saves a new order by renumbering the items out of place, one request each: the
 * backend has no reorder endpoint. A failure part-way leaves what was saved, which the
 * refetch then shows.
 */
export function useReorderContent(
  kind: "courses" | "modules" | "lessons" | "exercises",
) {
  return useContentMutation(
    async (items: { id: string; position: number }[]) => {
      for (const { id, position } of positionUpdates(items)) {
        await writer(kind).update(id, { position });
      }
    },
  );
}
