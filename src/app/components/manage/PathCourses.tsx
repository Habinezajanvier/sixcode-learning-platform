import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router";
import { CourseForm } from "@/app/components/forms/content/CourseForm";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { useCreateContent, useReorderContent } from "@/app/hooks/content.hooks";
import { publicationStatus } from "@/app/lib/content";
import { learnPaths } from "@/app/lib/learning";
import { ContentFormDialog } from "./ContentFormDialog";
import { OrderedList } from "./OrderedList";

/** A path's courses in their authored order, with the way to add another. */
export function PathCourses({ path }: { path: ILearningPathDetail }) {
  const [adding, setAdding] = useState(false);
  const create = useCreateContent("courses");
  const reorder = useReorderContent("courses");
  const courses = path.courses;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="neutral" size="sm" onClick={() => setAdding(true)}>
          <Plus aria-hidden />
          New course
        </Button>
      </div>
      {courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Courses hold the path's modules and lessons."
        />
      ) : (
        <OrderedList
          label="Courses"
          items={courses}
          itemName={(course) => course.title}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items)}
          renderItem={(course) => (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={learnPaths.manageCourse(course.id)}
                className="font-medium hover:underline"
              >
                {course.title}
              </Link>
              <StatusBadge {...publicationStatus(course.status)} />
            </div>
          )}
        />
      )}
      <ContentFormDialog
        open={adding}
        onOpenChange={setAdding}
        title="New course"
        description={`Added at the end of ${path.title}.`}
      >
        <CourseForm
          submitLabel="Create course"
          isPending={create.isPending}
          onCancel={() => setAdding(false)}
          onSubmit={(values) =>
            create.mutate(
              { ...values, learningPathId: path.id, position: courses.length },
              { onSuccess: () => setAdding(false) },
            )
          }
        />
      </ContentFormDialog>
    </div>
  );
}
