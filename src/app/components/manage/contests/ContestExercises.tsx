import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { useContestExerciseMutations } from "@/app/hooks/contestManagement.hooks";
import { byPosition } from "@/app/lib/reorder";
import { DeleteContentButton } from "../DeleteContentButton";
import { OrderedList } from "../OrderedList";
import { ContestExerciseDialog } from "./ContestExerciseDialog";

/** The contest's exercises in order, with their marks and weight; editable while a draft. */
export function ContestExercises({ contest }: { contest: IManagedContest }) {
  const editable = contest.status === "draft";
  const { add, update, remove, reorder } = useContestExerciseMutations(
    contest.id,
  );
  const [editing, setEditing] = useState<
    IManagedContestExercise | "new" | null
  >(null);
  const exercises = byPosition(contest.exercises);

  const details = (item: IManagedContestExercise) => (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{item.exercise.title}</span>
          {item.exercise.status !== "published" && (
            <Badge variant="outline">Not published</Badge>
          )}
          {item.exercise.visibility === "contest_only" && (
            <Badge variant="secondary">Contest only</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {item.maximumScore} marks · weight {item.scoringWeight}
        </p>
      </div>
      {editable && (
        <div className="flex shrink-0">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit marks for ${item.exercise.title}`}
            onClick={() => setEditing(item)}
          >
            <Pencil aria-hidden />
          </Button>
          <DeleteContentButton
            iconOnly
            name={item.exercise.title}
            title={`Remove ${item.exercise.title} from the contest?`}
            consequence="The exercise itself is kept."
            onConfirm={() => remove.mutateAsync(item.id)}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {exercises.length === 0 ? (
        <Typography variant="small" className="text-muted-foreground">
          No exercises yet. A contest needs at least one to be published.
        </Typography>
      ) : editable ? (
        <OrderedList
          label="Contest exercises"
          items={exercises}
          itemName={(item) => item.exercise.title}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items)}
          renderItem={details}
        />
      ) : (
        <ol
          aria-label="Contest exercises"
          className="divide-y rounded-xl border"
        >
          {exercises.map((item) => (
            <li key={item.id} className="px-4 py-3">
              {details(item)}
            </li>
          ))}
        </ol>
      )}
      {editable && (
        <Button variant="neutral" size="sm" onClick={() => setEditing("new")}>
          <Plus aria-hidden />
          Add exercise
        </Button>
      )}
      <ContestExerciseDialog
        editing={editing}
        taken={exercises.map((item) => item.exerciseId)}
        isPending={add.isPending || update.isPending}
        onClose={() => setEditing(null)}
        onSave={(values, exerciseId) =>
          exerciseId
            ? add.mutateAsync({
                ...values,
                exerciseId,
                position: exercises.length,
              })
            : update.mutateAsync({
                id: (editing as IManagedContestExercise).id,
                body: values,
              })
        }
      />
    </div>
  );
}
