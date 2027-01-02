import { FileText, History, ListChecks } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { StatusBadge } from "@/app/components/ui/status-badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import type { StatusTone } from "@/app/components/ui/types/status-badge";
import { Typography } from "@/app/components/ui/typography";

const STATUSES: [StatusTone, string][] = [
  ["neutral", "Pending"],
  ["active", "Running"],
  ["info", "Awaiting review"],
  ["success", "Accepted"],
  ["warning", "Time limit exceeded"],
  ["error", "Rejected"],
];

export function NavigationShowcase() {
  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: "Learning paths", to: "/design-system" },
          { label: "Frontend Foundations", to: "/design-system" },
          { label: "JavaScript Basics" },
        ]}
      />

      <Tabs defaultValue="instructions" className="max-w-xl">
        <TabsList>
          <TabsTrigger value="instructions">
            <FileText />
            Instructions
          </TabsTrigger>
          <TabsTrigger value="results">
            <ListChecks />
            Results
          </TabsTrigger>
          <TabsTrigger value="history">
            <History />
            History
          </TabsTrigger>
        </TabsList>
        {["instructions", "results", "history"].map((value) => (
          <TabsContent key={value} value={value}>
            <Typography variant="small" className="text-muted-foreground">
              The {value} panel. Use the arrow keys to move between tabs.
            </Typography>
          </TabsContent>
        ))}
      </Tabs>

      <Tabs defaultValue="exercises" className="max-w-xl">
        <TabsList look="folder">
          <TabsTrigger look="folder" value="exercises">
            <ListChecks />
            Exercises
            <Badge className="rounded-full border-transparent bg-muted text-foreground">
              4
            </Badge>
          </TabsTrigger>
          <TabsTrigger look="folder" value="history">
            <History />
            History
          </TabsTrigger>
        </TabsList>
        {["exercises", "history"].map((value) => (
          <TabsContent key={value} value={value}>
            <Typography variant="small" className="text-muted-foreground">
              The {value} panel, in tabs that switch a whole page.
            </Typography>
          </TabsContent>
        ))}
      </Tabs>

      <div className="flex flex-wrap gap-2">
        {STATUSES.map(([tone, label]) => (
          <StatusBadge key={tone} tone={tone} label={label} />
        ))}
      </div>
    </div>
  );
}
