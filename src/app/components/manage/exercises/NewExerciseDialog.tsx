import { useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { ModulePicker } from "@/app/components/forms/content/ModulePicker";
import { Button } from "@/app/components/ui/button";
import { useExerciseLinkState } from "@/app/hooks/exerciseReturn.hooks";
import { learnPaths } from "@/app/lib/learning";
import { ContentFormDialog } from "../ContentFormDialog";

/** Asks which module a new exercise belongs to, then opens its form. */
export function NewExerciseDialog() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const linkState = useExerciseLinkState();

  return (
    <>
      <Button variant="ink" onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        New exercise
      </Button>
      <ContentFormDialog
        open={open}
        onOpenChange={setOpen}
        title="New exercise"
        description="Choose the module it belongs to. It doesn't need a lesson or a contest."
      >
        <ModulePicker
          submitLabel="Continue"
          onCancel={() => setOpen(false)}
          onSubmit={(moduleId) =>
            navigate(learnPaths.newExercise(moduleId), {
              state: linkState,
            })
          }
        />
      </ContentFormDialog>
    </>
  );
}
