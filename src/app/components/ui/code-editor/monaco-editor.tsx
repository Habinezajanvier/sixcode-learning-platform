import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import {
  applyMonacoTheme,
  MONACO_THEME,
  registerSiblingFiles,
} from "@/app/lib/monaco";
import { Skeleton } from "../skeleton";
import type { CodeEditorProps } from "../types/code-editor";
import { cn } from "../utils";

export function MonacoEditor({
  value,
  defaultValue,
  language = "typescript",
  path,
  onChange,
  siblingFiles,
  readOnly = false,
  height = 320,
  "aria-label": ariaLabel,
  className,
}: CodeEditorProps) {
  const [monaco, setMonaco] = useState<Monaco | null>(null);
  const siblings = useRef<{ dispose: () => void } | null>(null);

  useEffect(() => () => siblings.current?.dispose(), []);

  // ThemeProvider flips `.dark` on <html>; rebuild the theme once the new tokens apply.
  useEffect(() => {
    if (!monaco) return;
    const observer = new MutationObserver(() => applyMonacoTheme(monaco));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [monaco]);

  const handleMount: OnMount = (editor, instance) => {
    editor.updateOptions({
      fontFamily: getComputedStyle(editor.getContainerDomNode()).fontFamily,
    });
    // Monaco measures glyphs once; re-measure after the web font arrives or the cursor drifts.
    void document.fonts.ready.then(() => instance.editor.remeasureFonts());
    siblings.current = registerSiblingFiles(instance, siblingFiles ?? []);
    setMonaco(instance);
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-card font-mono",
        className,
      )}
    >
      <Editor
        height={height}
        language={language}
        value={value}
        defaultValue={defaultValue}
        path={path}
        theme={MONACO_THEME}
        beforeMount={applyMonacoTheme}
        onMount={handleMount}
        onChange={(next) => onChange?.(next ?? "")}
        loading={<Skeleton className="size-full rounded-none" />}
        options={{
          readOnly,
          ariaLabel,
          automaticLayout: true,
          fontSize: 14,
          lineHeight: 22,
          tabSize: 2,
          minimap: { enabled: false },
          overviewRulerLanes: 0,
          padding: { top: 16, bottom: 16 },
          scrollBeyondLastLine: false,
          scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        }}
      />
    </div>
  );
}
