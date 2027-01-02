import { FileCode2 } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { CodeLines } from "./CodeLines";
import type { SampleFile } from "./sampleExercise";

export function PreviewEditor({ files }: { files: SampleFile[] }) {
  return (
    <Tabs defaultValue={files[0].path} className="min-w-0 gap-0">
      <div className="flex h-11 shrink-0 items-center border-b px-2">
        <TabsList inBar aria-label="Sample files" className="flex-1">
          {files.map(({ path }) => (
            <TabsTrigger key={path} value={path} className="font-mono text-xs">
              <FileCode2 />
              {path}
            </TabsTrigger>
          ))}
        </TabsList>
        <span className="px-2 text-xs text-muted-foreground">JavaScript</span>
      </div>
      {files.map(({ path, code, focusLine }) => (
        <TabsContent
          key={path}
          value={path}
          className="min-h-44 flex-1 overflow-x-auto rounded-none focus-visible:ring-inset"
        >
          <CodeLines code={code} focusLine={focusLine} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
