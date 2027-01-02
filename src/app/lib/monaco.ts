import { fullHex } from "@/app/lib/color";
import { loader, type Monaco } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import CssWorker from "monaco-editor/language/css/css.worker?worker";
import HtmlWorker from "monaco-editor/language/html/html.worker?worker";
import JsonWorker from "monaco-editor/language/json/json.worker?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker?worker";
import {
  type FormatFailure,
  FormatFailureError,
  formatPython,
} from "./pythonFormatter";

const WORKERS: Record<string, new () => Worker> = {
  json: JsonWorker,
  css: CssWorker,
  scss: CssWorker,
  less: CssWorker,
  html: HtmlWorker,
  handlebars: HtmlWorker,
  razor: HtmlWorker,
  typescript: TsWorker,
  javascript: TsWorker,
};

self.MonacoEnvironment = {
  getWorker: (_id, label) => new (WORKERS[label] ?? EditorWorker)(),
};

// Serve Monaco from our bundle instead of the loader's default CDN.
loader.config({ monaco });

// Exercise files import each other (`./types`); the default Classic resolution cannot follow those.
monaco.typescript.typescriptDefaults.setCompilerOptions({
  ...monaco.typescript.typescriptDefaults.getCompilerOptions(),
  target: monaco.typescript.ScriptTarget.ES2020,
  module: monaco.typescript.ModuleKind.ESNext,
  moduleResolution: monaco.typescript.ModuleResolutionKind.NodeJs,
  allowNonTsExtensions: true,
});

type FormatFailureListener = (modelUri: string, reason: FormatFailure) => void;
const formatFailureListeners = new Set<FormatFailureListener>();

/** Hears every formatting failure, with the model it was for; returns the unsubscribe. */
export function onFormatFailure(listener: FormatFailureListener) {
  formatFailureListeners.add(listener);
  return () => {
    formatFailureListeners.delete(listener);
  };
}

// Monaco formats only web languages itself; Ruff covers Python. A failure is reported
// to listeners because Monaco would otherwise swallow it and the button would do nothing.
monaco.languages.registerDocumentFormattingEditProvider("python", {
  displayName: "Ruff",
  provideDocumentFormattingEdits: async (model, options) => {
    try {
      const text = await formatPython(
        model.getValue(),
        model.uri.path,
        options,
      );
      return [{ range: model.getFullModelRange(), text }];
    } catch (error) {
      const reason =
        error instanceof FormatFailureError ? error.reason : "syntax";
      formatFailureListeners.forEach((listener) =>
        listener(model.uri.toString(), reason),
      );
      return [];
    }
  },
});

/** Name of the Monaco theme built from the SixCode design tokens. */
export const MONACO_THEME = "sixcode";

function token(name: string) {
  return fullHex(
    getComputedStyle(document.documentElement)
      .getPropertyValue(`--${name}`)
      .trim(),
  );
}

/**
 * Registers the SixCode Monaco theme from the live CSS tokens and activates it.
 * Call again after the app theme changes — Monaco cannot read CSS variables itself.
 */
export function applyMonacoTheme(instance: Monaco) {
  const isDark = document.documentElement.classList.contains("dark");
  const brand = token("brand");
  const muted = token("muted-foreground");

  instance.editor.defineTheme(MONACO_THEME, {
    base: isDark ? "vs-dark" : "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: muted.slice(1), fontStyle: "italic" },
      { token: "keyword", foreground: brand.slice(1) },
    ],
    colors: {
      "editor.background": token("card"),
      "editor.foreground": token("foreground"),
      "editorLineNumber.foreground": muted,
      "editorLineNumber.activeForeground": token("foreground"),
      "editor.lineHighlightBackground": token("muted"),
      "editor.lineHighlightBorder": token("muted"),
      "editorCursor.foreground": brand,
      "editor.selectionBackground": `${brand}40`,
      "editor.inactiveSelectionBackground": `${brand}20`,
      "editorIndentGuide.background1": token("border"),
      "editorWidget.background": token("popover"),
      "editorWidget.border": token("border"),
      "editorSuggestWidget.selectedBackground": token("accent"),
      focusBorder: token("ring"),
    },
  });
  instance.editor.setTheme(MONACO_THEME);
}

/** A file of the same project as the open one, known to the language service. */
export interface SiblingFile {
  path: string;
  language: string;
  value: string;
}

/**
 * Registers sibling TypeScript/JavaScript files as extra libs so imports between files
 * type-check. Models would not do: the TS worker only syncs the model being
 * validated, so an unopened sibling stays invisible to it. An open model still
 * takes precedence over its extra lib.
 */
export function registerSiblingFiles(
  instance: Monaco,
  files: SiblingFile[],
): { dispose: () => void } {
  const { typescriptDefaults, javascriptDefaults } = instance.typescript;
  const libs = files.flatMap((file) => {
    if (file.language === "typescript")
      return [typescriptDefaults.addExtraLib(file.value, file.path)];
    if (file.language === "javascript")
      return [javascriptDefaults.addExtraLib(file.value, file.path)];
    return [];
  });
  return { dispose: () => libs.forEach((lib) => lib.dispose()) };
}
