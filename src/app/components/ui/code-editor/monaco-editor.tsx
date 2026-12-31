import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import type { editor as MonacoEditorApi } from "monaco-editor";
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  applyMonacoTheme,
  MONACO_THEME,
  onFormatFailure as onAnyFormatFailure,
  registerSiblingFiles,
} from "@/app/lib/monaco";
import type { FormatFailure } from "@/app/lib/pythonFormatter";
import { Skeleton } from "../skeleton";
import type { CodeEditorProps } from "../types/code-editor";
import { cn } from "../utils";

export function MonacoEditor({
  ref,
  value,
  defaultValue,
  language = "typescript",
  path,
  onChange,
  siblingFiles,
  readOnly = false,
  fontSize = 14,
  wordWrap = false,
  onFormatFailure,
  height = 320,
  "aria-label": ariaLabel,
  className,
}: CodeEditorProps) {
  const [monaco, setMonaco] = useState<Monaco | null>(null);
  const siblings = useRef<{ dispose: () => void } | null>(null);
  const editorRef = useRef<MonacoEditorApi.IStandaloneCodeEditor | null>(null);

  useImperativeHandle(ref, () => ({
    format: async () => {
      const action = editorRef.current?.getAction(
        "editor.action.formatDocument",
      );
      if (!action?.isSupported()) return false;
      await action.run();
      return true;
    },
    focus: () => editorRef.current?.focus(),
    revealPosition: (lineNumber, column = 1) => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.setPosition({ lineNumber, column });
      editor.revealPositionInCenter({ lineNumber, column });
      editor.focus();
    },
  }));

  useEffect(() => () => siblings.current?.dispose(), []);

  const reportFormatFailure = useEffectEvent(
    (modelUri: string, reason: FormatFailure) => {
      if (modelUri === editorRef.current?.getModel()?.uri.toString())
        onFormatFailure?.(reason);
    },
  );
  useEffect(() => onAnyFormatFailure(reportFormatFailure), []);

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
    editorRef.current = editor;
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
          fontSize,
          lineHeight: Math.round(fontSize * 1.6),
          lineNumbers: "on",
          wordWrap: wordWrap ? "on" : "off",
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
