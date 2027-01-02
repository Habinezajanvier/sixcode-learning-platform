import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { useManagedPath } from "@/app/hooks/content.hooks";
import { useAllLearningPaths, useCourse } from "@/app/hooks/learning.hooks";
import { FormActions } from "./FormActions";

interface ModulePickerProps {
  submitLabel: string;
  onSubmit: (moduleId: string) => void;
  onCancel: () => void;
}

/** Narrows down to one module: its learning path, then its course. */
export function ModulePicker({
  submitLabel,
  onSubmit,
  onCancel,
}: ModulePickerProps) {
  const [pathId, setPathId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [missing, setMissing] = useState(false);
  const paths = useAllLearningPaths();
  const path = useManagedPath(pathId);
  const course = useCourse(courseId);
  const failed = [paths, path, course].find((query) => query.isError);

  const levels = [
    {
      id: "module-path",
      label: "Learning path",
      value: pathId,
      options: paths.data,
      ready: true,
      empty: "No learning paths yet. Create one under Content first.",
      choose: (id: string) => {
        setPathId(id);
        setCourseId("");
        setModuleId("");
      },
    },
    {
      id: "module-course",
      label: "Course",
      value: courseId,
      options: path.data?.courses,
      ready: !!pathId,
      empty: "This path has no courses yet. Add one under Content first.",
      choose: (id: string) => {
        setCourseId(id);
        setModuleId("");
      },
    },
    {
      id: "module-module",
      label: "Module",
      value: moduleId,
      options: course.data?.modules,
      ready: !!courseId,
      empty: "This course has no modules yet. Add one under Content first.",
      choose: setModuleId,
    },
  ];

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (moduleId) onSubmit(moduleId);
        else setMissing(true);
      }}
    >
      {levels.map(({ id, label, value, options, ready, empty, choose }) => {
        const invalid = missing && ready && !value && !!options?.length;
        return (
          <FormField
            key={id}
            id={id}
            label={label}
            required
            hint={ready && options?.length === 0 ? empty : undefined}
            error={invalid ? `Choose a ${label.toLowerCase()}.` : undefined}
          >
            <Select
              id={id}
              value={value}
              disabled={!ready || !options?.length}
              aria-invalid={invalid}
              onChange={(event) => {
                choose(event.target.value);
                setMissing(false);
              }}
            >
              <option value="">
                {ready && !options && !failed
                  ? "Loading…"
                  : `Choose a ${label.toLowerCase()}`}
              </option>
              {options?.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.title}
                </option>
              ))}
            </Select>
          </FormField>
        );
      })}
      {failed && (
        <Alert variant="error" title="The choices couldn't be loaded.">
          <Button
            type="button"
            size="sm"
            variant="neutral"
            onClick={() => void failed.refetch()}
          >
            Try again
          </Button>
        </Alert>
      )}
      <FormActions
        submitLabel={submitLabel}
        isPending={false}
        onCancel={onCancel}
      />
    </form>
  );
}
