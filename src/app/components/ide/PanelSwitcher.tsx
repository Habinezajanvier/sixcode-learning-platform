import { Button } from "@/app/components/ui/button";

export type IdePanel = "instructions" | "code" | "console";

const PANELS: { id: IdePanel; label: string }[] = [
  { id: "instructions", label: "Instructions" },
  { id: "code", label: "Code" },
  { id: "console", label: "Console" },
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
      className="flex shrink-0 gap-1 border-b px-2 py-1.5 lg:hidden"
    >
      {PANELS.map((panel) => (
        <Button
          key={panel.id}
          role="tab"
          aria-selected={panel.id === active}
          size="sm"
          variant={panel.id === active ? "secondary" : "ghost"}
          className="flex-1"
          onClick={() => onChange(panel.id)}
        >
          {panel.label}
        </Button>
      ))}
    </div>
  );
}
