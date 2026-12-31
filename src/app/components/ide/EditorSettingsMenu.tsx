import { Settings2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import {
  EDITOR_FONT_SIZES,
  type EditorSettings,
} from "@/app/hooks/editorSettings.hooks";

interface EditorSettingsMenuProps {
  settings: EditorSettings;
  onChange: (patch: Partial<EditorSettings>) => void;
}

export function EditorSettingsMenu({
  settings,
  onChange,
}: EditorSettingsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="Editor settings"
          title="Editor settings"
        >
          <Settings2 />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Font size</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={String(settings.fontSize)}
          onValueChange={(value) => onChange({ fontSize: Number(value) })}
        >
          {EDITOR_FONT_SIZES.map((size) => (
            <DropdownMenuRadioItem key={size.value} value={String(size.value)}>
              {size.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={settings.wordWrap}
          onCheckedChange={(checked) => onChange({ wordWrap: checked })}
        >
          Wrap long lines
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
