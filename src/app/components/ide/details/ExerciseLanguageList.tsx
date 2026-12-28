import { Badge } from "@/app/components/ui/badge";
import { languageLabel } from "@/app/lib/learning";

interface ExerciseLanguageListProps {
  languages: IExerciseLanguage[];
  currentId?: string;
}

export function ExerciseLanguageList({
  languages,
  currentId,
}: ExerciseLanguageListProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {languages.map((language) => {
        const {
          language: name,
          languageVersion,
          runtimeType,
        } = language.executionProfile;
        const current = language.id === currentId;
        return (
          <li key={language.id}>
            <Badge
              variant={current ? "default" : "outline"}
              aria-current={current || undefined}
            >
              {languageLabel(name, languageVersion)}
              {runtimeType === "browser" && " · runs in browser"}
              {current && <span className="sr-only"> (in use)</span>}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
