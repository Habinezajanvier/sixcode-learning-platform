import { tabListStyles, tabStyles } from "@/app/components/ui/tab-styles";
import { cn } from "@/app/components/ui/utils";

export type IdePanel = "instructions" | "code" | "output";

const PANELS: { id: IdePanel; label: string }[] = [
  { id: "instructions", label: "Instructions" },
  { id: "code", label: "Code" },
  { id: "output", label: "Output" },
];

interface PanelSwitcherProps {
  active: IdePanel;
  onChange: (panel: IdePanel) => void;
}

/** Below `lg` the IDE shows one panel at a time; this picks which. */
export function PanelSwitcher({ active, onChange }: PanelSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Panels"
      className={cn(tabListStyles(), "shrink-0 px-2 lg:hidden")}
    >
      {PANELS.map((panel) => (
        <button
          key={panel.id}
          type="button"
          role="tab"
          aria-selected={panel.id === active}
          className={cn(tabStyles(), "flex-1")}
          onClick={() => onChange(panel.id)}
        >
          {panel.label}
        </button>
      ))}
    </div>
  );
}
