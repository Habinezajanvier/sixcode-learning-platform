import { Alert } from "@/app/components/ui/alert";
import { CodeEditor } from "@/app/components/ui/code-editor";
import { Typography } from "@/app/components/ui/typography";
import { LANGUAGE_LABELS } from "@/app/lib/learning";
import { RichText } from "./RichText";

const EXTENSIONS: Record<CodeLanguage, string> = {
  javascript: "js",
  typescript: "ts",
  python: "py",
  sql: "sql",
};

const LINE_HEIGHT = 22;
const VERTICAL_PADDING = 32;

interface LessonBlockViewProps {
  block: LessonBlock;
  /** Monaco model path for code blocks, without the file extension. */
  modelPath: string;
}

function LessonBlockView({ block, modelPath }: LessonBlockViewProps) {
  switch (block.type) {
    case "heading":
      return <Typography variant="h3">{block.text}</Typography>;
    case "paragraph":
      return (
        <Typography variant="p" className="text-foreground/90">
          <RichText text={block.text} />
        </Typography>
      );
    case "callout":
      return (
        <Alert variant={block.variant} title={block.title}>
          <RichText text={block.text} />
        </Alert>
      );
    case "code":
      return (
        <CodeEditor
          readOnly
          path={`${modelPath}.${EXTENSIONS[block.language]}`}
          language={block.language}
          defaultValue={block.code}
          aria-label={`${LANGUAGE_LABELS[block.language]} example`}
          height={
            block.code.split("\n").length * LINE_HEIGHT + VERTICAL_PADDING
          }
        />
      );
  }
}

interface LessonContentProps {
  lessonId: number;
  blocks: LessonBlock[];
}

export function LessonContent({ lessonId, blocks }: LessonContentProps) {
  return (
    <article className="space-y-6">
      {blocks.map((block, index) => (
        <LessonBlockView
          key={index}
          block={block}
          modelPath={`file:///lessons/${lessonId}/example-${index}`}
        />
      ))}
    </article>
  );
}
