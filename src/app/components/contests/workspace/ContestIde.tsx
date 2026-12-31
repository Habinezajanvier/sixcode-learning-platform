import { useExerciseLanguage } from "@/app/hooks/ide.hooks";
import {
  ContestWorkspace,
  type ContestWorkspaceProps,
} from "./ContestWorkspace";

type ContestIdeProps = Omit<
  ContestWorkspaceProps,
  "languageId" | "onLanguageChange"
>;

/** Mount with a key per contest exercise; switching language remounts the workspace. */
export function ContestIde(props: ContestIdeProps) {
  const [languageId, setLanguageId] = useExerciseLanguage(props.exercise);

  return (
    <ContestWorkspace
      key={languageId ?? "none"}
      {...props}
      languageId={languageId}
      onLanguageChange={setLanguageId}
    />
  );
}
