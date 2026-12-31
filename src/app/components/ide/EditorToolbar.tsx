import { WandSparkles } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import type { EditorSettings } from "@/app/hooks/editorSettings.hooks";
import { shortcutKeys } from "@/app/lib/keyboard";
import { languageLabel } from "@/app/lib/learning";
import { EditorSettingsMenu } from "./EditorSettingsMenu";
import { ShortcutsDialog } from "./ShortcutsDialog";

const profileLabel = ({ executionProfile }: IExerciseLanguage) =>
  languageLabel(executionProfile.language, executionProfile.languageVersion);

interface EditorToolbarProps {
  languages: IExerciseLanguage[];
  language?: IExerciseLanguage;
  onLanguageChange: (languageId: string) => void;
  canFormat: boolean;
  onFormat: () => void;
  settings: EditorSettings;
  onSettingsChange: (patch: Partial<EditorSettings>) => void;
}

export function EditorToolbar({
  languages,
  language,
  onLanguageChange,
  canFormat,
  onFormat,
  settings,
  onSettingsChange,
}: EditorToolbarProps) {
  return (
    <div className="flex shrink-0 items-center gap-1 px-2">
      {languages.length > 1 ? (
        <Select
          size="sm"
          aria-label="Language"
          title="Each language keeps its own code"
          value={language?.id}
          onChange={(event) => onLanguageChange(event.target.value)}
          className="w-auto"
        >
          {languages.map((option) => (
            <option key={option.id} value={option.id}>
              {profileLabel(option)}
            </option>
          ))}
        </Select>
      ) : (
        language && (
          <Typography variant="caption" className="px-1 font-mono">
            {profileLabel(language)}
          </Typography>
        )
      )}
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        aria-label="Format file"
        title={
          canFormat
            ? `Format file (${shortcutKeys(["Shift", "Alt", "F"]).join("+")})`
            : "Formatting isn't available for this file"
        }
        disabled={!canFormat}
        onClick={onFormat}
      >
        <WandSparkles />
      </Button>
      <EditorSettingsMenu settings={settings} onChange={onSettingsChange} />
      <ShortcutsDialog />
    </div>
  );
}
