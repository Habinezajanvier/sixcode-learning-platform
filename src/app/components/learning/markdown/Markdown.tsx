import { isValidElement, useMemo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/app/components/ui/utils";
import type { LessonHeading } from "@/app/lib/markdown";
import { CodeBlock } from "./CodeBlock";

interface MarkdownProps {
  content: string;
  /** From `extractHeadings(content)`: gives each heading the id the contents list links to. */
  headings?: LessonHeading[];
}

const HEADING_STYLES = {
  h2: "mt-10 mb-4 scroll-mt-24 font-sans text-2xl font-semibold tracking-tight",
  h3: "mt-8 mb-3 scroll-mt-24 text-xl font-semibold",
  h4: "mt-6 mb-2 scroll-mt-24 text-lg font-semibold",
  h5: "mt-6 mb-2 scroll-mt-24 font-semibold",
  h6: "mt-6 mb-2 scroll-mt-24 font-semibold text-muted-foreground",
} as const;

// One level down: the lesson title is the page's only h1.
const LEVELS = {
  h1: "h2",
  h2: "h3",
  h3: "h4",
  h4: "h5",
  h5: "h6",
  h6: "h6",
} as const;

const textOf = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(textOf).join("")
      : isValidElement<{ children?: React.ReactNode }>(node)
        ? textOf(node.props.children)
        : "";

const NO_HEADINGS: LessonHeading[] = [];

const isExternal = (href?: string) => !!href && /^https?:\/\//.test(href);

function buildComponents(headings: LessonHeading[]): Components {
  const idAt = new Map(headings.map((h) => [h.line, h.id]));

  const heading = (level: keyof typeof LEVELS): Components[typeof level] =>
    function Heading({ node, children }) {
      const Tag = LEVELS[level];
      const line = node?.position?.start.line;
      return (
        <Tag
          id={line ? idAt.get(line) : undefined}
          className={HEADING_STYLES[Tag]}
        >
          {children}
        </Tag>
      );
    };

  return {
    h1: heading("h1"),
    h2: heading("h2"),
    h3: heading("h3"),
    h4: heading("h4"),
    h5: heading("h5"),
    h6: heading("h6"),
    p: ({ children }) => <p className="my-4">{children}</p>,
    a: ({ href, children }) => (
      <a
        href={href}
        className="font-medium text-brand underline underline-offset-4"
        {...(isExternal(href) && {
          target: "_blank",
          rel: "noopener noreferrer",
        })}
      >
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="my-4 list-disc space-y-1.5 pl-6">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="my-4 list-decimal space-y-1.5 pl-6">{children}</ol>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-l-4 border-brand/50 pl-4 text-muted-foreground">
        {children}
      </blockquote>
    ),
    pre: ({ children }) => {
      const code = isValidElement<{
        className?: string;
        children?: React.ReactNode;
      }>(children)
        ? children.props
        : undefined;
      const language = /language-([\w+-]+)/.exec(code?.className ?? "")?.[1];
      return (
        <CodeBlock
          code={textOf(code?.children).replace(/\n$/, "")}
          language={language}
        />
      );
    },
    code: ({ children, className }) => (
      <code
        className={cn(
          "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em]",
          className,
        )}
      >
        {children}
      </code>
    ),
    img: ({ src, alt }) => (
      <img
        src={typeof src === "string" ? src : undefined}
        alt={alt ?? ""}
        loading="lazy"
        className="my-6 max-w-full rounded-xl border"
      />
    ),
    table: ({ children }) => (
      <div className="my-6 overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border-b bg-muted/50 px-4 py-2 text-left font-semibold">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border-b px-4 py-2 align-top">{children}</td>
    ),
    hr: () => <hr className="my-10 border-border" />,
  };
}

export function Markdown({ content, headings = NO_HEADINGS }: MarkdownProps) {
  // Built once per set of headings: new component types would remount the whole lesson.
  const components = useMemo(() => buildComponents(headings), [headings]);

  return (
    <div className="text-base leading-7 break-words text-foreground/90">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
