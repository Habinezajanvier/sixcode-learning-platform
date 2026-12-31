import { describe, expect, it } from "vitest";
import {
  canRunInBrowser,
  defaultLanguage,
  editorLanguage,
  entryFile,
  languageFiles,
} from "./exercise";

const language = (
  id: string,
  runtimeType: RuntimeType,
  lang: string,
  isDefault = false,
) =>
  ({
    id,
    isDefault,
    executionProfile: { runtimeType, language: lang },
  }) as IExerciseLanguage;

const file = (
  filePath: string,
  exerciseLanguageId: string | null,
  extra: Partial<IExerciseFile> = {},
) =>
  ({
    id: `${exerciseLanguageId}:${filePath}`,
    filePath,
    exerciseLanguageId,
    content: "",
    language: null,
    isEntryPoint: false,
    ...extra,
  }) as IExerciseFile;

const exercise = {
  languages: [
    language("js", "browser", "javascript"),
    language("py", "container", "python", true),
  ],
  files: [
    file("README.md", null),
    file("main.py", "py", { isEntryPoint: true }),
    file("util.py", null),
    file("util.py", "py", { content: "python-specific" }),
    file("index.js", "js"),
  ],
} as IExerciseDetail;

describe("exercise helpers", () => {
  it("opens the language marked default", () => {
    expect(defaultLanguage(exercise)?.id).toBe("py");
    expect(defaultLanguage({ ...exercise, languages: [] })).toBeUndefined();
  });

  it("shows shared files plus the language's own, the language's winning a clash", () => {
    const files = languageFiles(exercise, "py");
    expect(files.map((f) => f.filePath)).toEqual([
      "main.py",
      "README.md",
      "util.py",
    ]);
    expect(files.find((f) => f.filePath === "util.py")?.content).toBe(
      "python-specific",
    );
  });

  it("starts from the flagged entry point", () => {
    expect(entryFile(languageFiles(exercise, "py"))?.filePath).toBe("main.py");
    expect(entryFile([])).toBeUndefined();
  });

  it("falls back to the language profile for the editor language", () => {
    const [js, py] = exercise.languages;
    expect(editorLanguage(file("a", null, { language: "html" }), js)).toBe(
      "html",
    );
    expect(editorLanguage(file("a", null), py)).toBe("python");
  });

  it("reads a file's language from its extension before the exercise's", () => {
    const [js] = exercise.languages;
    expect(editorLanguage(file("style.css", null), js)).toBe("css");
    expect(editorLanguage(file("src/App.TSX", null), js)).toBe("typescript");
    expect(editorLanguage(file("Makefile", null), js)).toBe("javascript");
    expect(
      editorLanguage(file("main", null), language("c", "container", "C++")),
    ).toBe("cpp");
  });

  it("runs browser-runtime profiles in the browser, containers on the server", () => {
    const [js, py] = exercise.languages;
    expect(canRunInBrowser(js)).toBe(true);
    expect(canRunInBrowser(py)).toBe(false);
    expect(canRunInBrowser(language("x", "container", "javascript"))).toBe(
      false,
    );
    expect(canRunInBrowser(language("x", "browser", "python"))).toBe(true);
    expect(canRunInBrowser(undefined)).toBe(false);
  });
});
