import { useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { Spinner } from "@/app/components/ui/spinner";
import { Typography } from "@/app/components/ui/typography";
import { useExerciseLanguageMutations } from "@/app/hooks/exerciseAuthoring.hooks";
import { useExecutionProfiles } from "@/app/hooks/profiles.hooks";
import { learnPaths } from "@/app/lib/learning";
import { byPosition } from "@/app/lib/reorder";
import { DeleteContentButton } from "../DeleteContentButton";
import { OrderedList } from "../OrderedList";
import { ExecutionProfileFacts } from "./ExecutionProfileFacts";

/** The languages an exercise can be solved in, each run by an execution profile. */
export function ExerciseLanguages({
  exercise,
}: {
  exercise: IManagedExercise;
}) {
  const profiles = useExecutionProfiles();
  const { add, makeDefault, remove, reorder } = useExerciseLanguageMutations(
    exercise.id,
  );
  const [choice, setChoice] = useState("");
  const languages = byPosition(exercise.languages);
  const used = new Set(languages.map((l) => l.executionProfileId));
  const available = (profiles.data ?? []).filter((p) => !used.has(p.id));

  return (
    <div className="space-y-4">
      {languages.length === 0 ? (
        <Typography variant="small" className="text-muted-foreground">
          No languages yet. Learners can't open the exercise until it has one.
        </Typography>
      ) : (
        <OrderedList
          label="Languages"
          items={languages}
          itemName={(l) => l.executionProfile.name}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items)}
          renderItem={(language) => (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {language.executionProfile.name}
                  </span>
                  {language.isDefault && <Badge variant="ink">Default</Badge>}
                </div>
                <ExecutionProfileFacts
                  profile={profiles.data?.find(
                    (p) => p.id === language.executionProfileId,
                  )}
                  summary={language.executionProfile}
                />
              </div>
              <div className="flex items-center gap-1">
                {!language.isDefault && (
                  <Button
                    size="sm"
                    variant="neutral"
                    disabled={makeDefault.isPending}
                    onClick={() => makeDefault.mutate(language.id)}
                  >
                    Make default
                  </Button>
                )}
                <DeleteContentButton
                  iconOnly
                  name={language.executionProfile.name}
                  title={`Remove ${language.executionProfile.name}?`}
                  consequence="Starter files used only by this language are deleted with it."
                  onConfirm={() => remove.mutateAsync(language.id)}
                />
              </div>
            </div>
          )}
        />
      )}
      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          if (!choice) return;
          add.mutate(
            { executionProfileId: choice, position: languages.length },
            { onSuccess: () => setChoice("") },
          );
        }}
      >
        <div className="flex-1">
          <FormField
            id="language-profile"
            label="Add a language"
            hint={
              profiles.isError ? (
                "The execution profiles couldn't be loaded."
              ) : (
                <>
                  Each execution profile runs one language and version.{" "}
                  <Link
                    to={learnPaths.executionProfiles()}
                    className="underline"
                  >
                    Manage profiles
                  </Link>
                </>
              )
            }
          >
            <Select
              id="language-profile"
              value={choice}
              disabled={!profiles.data}
              onChange={(e) => setChoice(e.target.value)}
            >
              <option value="">Choose an execution profile</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <Button
          type="submit"
          variant="neutral"
          disabled={!choice || add.isPending}
          aria-busy={add.isPending}
          className="sm:mb-7"
        >
          {add.isPending ? (
            <Spinner decorative className="text-current" />
          ) : (
            <Plus aria-hidden />
          )}
          Add language
        </Button>
      </form>
    </div>
  );
}
