import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { Button } from "@/app/components/ui/button";
import { FieldHint } from "@/app/components/ui/label";
import { SearchField } from "@/app/components/ui/search-field";
import { Select } from "@/app/components/ui/select";
import { Spinner } from "@/app/components/ui/spinner";
import { useDebouncedValue } from "@/app/hooks/debounce.hooks";
import { useExercisePages } from "@/app/hooks/learning.hooks";
import {
  contestExerciseSchema,
  type ContestExerciseFormValues,
} from "@/app/lib/zod-schema";
import { ContestExerciseFields } from "./ContestExerciseFields";

export interface ContestExerciseValues {
  maximumScore: number;
  scoringWeight: number;
}

interface ContestExerciseFormProps {
  /** Absent when adding; the exercise is then chosen here. */
  current?: IManagedContestExercise;
  /** Exercises already in the contest, left out of the choice. */
  taken: string[];
  isPending: boolean;
  onCancel: () => void;
  /** `exerciseId` is set only when adding. */
  onSubmit: (values: ContestExerciseValues, exerciseId?: string) => void;
}

export function ContestExerciseForm({
  current,
  taken,
  isPending,
  onCancel,
  onSubmit,
}: ContestExerciseFormProps) {
  const [search, setSearch] = useState("");
  const [exerciseId, setExerciseId] = useState("");
  const [missing, setMissing] = useState(false);
  const term = useDebouncedValue(search.trim());
  const results = useExercisePages(
    { limit: 20, ...(term && { search: term }) },
    !current,
  );
  const choices = (results.data ?? []).filter((e) => !taken.includes(e.id));
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContestExerciseFormValues>({
    resolver: zodResolver(contestExerciseSchema),
    defaultValues: {
      maximumScore: String(current?.maximumScore ?? 100),
      scoringWeight: String(current?.scoringWeight ?? 1),
    },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((values) => {
        if (!current && !exerciseId) return setMissing(true);
        onSubmit(
          {
            maximumScore: Number(values.maximumScore),
            scoringWeight: Number(values.scoringWeight),
          },
          current ? undefined : exerciseId,
        );
      })}
    >
      {!current && (
        <div className="flex flex-col gap-2">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Search exercises"
            aria-label="Search exercises"
          />
          <Select
            aria-label="Exercise"
            aria-invalid={missing}
            value={exerciseId}
            onChange={(e) => {
              setExerciseId(e.target.value);
              setMissing(false);
            }}
          >
            <option value="">Choose an exercise</option>
            {choices.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
                {e.status !== "published" ? ` (${e.status})` : ""}
              </option>
            ))}
          </Select>
          {results.hasNextPage && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="self-start"
              disabled={results.isFetchingNextPage}
              aria-busy={results.isFetchingNextPage}
              onClick={() => void results.fetchNextPage()}
            >
              {results.isFetchingNextPage && (
                <Spinner decorative className="text-current" />
              )}
              Load more exercises
            </Button>
          )}
          <FieldHint variant={missing ? "error" : undefined}>
            {missing
              ? "Choose the exercise to add."
              : "Only published exercises with an assessment profile can be published in a contest."}
          </FieldHint>
        </div>
      )}
      <ContestExerciseFields register={register} errors={errors} />
      <FormActions
        submitLabel={current ? "Save marks" : "Add exercise"}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
