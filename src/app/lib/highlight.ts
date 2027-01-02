export type CodeTokenKind = "keyword" | "string" | "comment" | "plain";

export interface CodeToken {
  kind: CodeTokenKind;
  text: string;
}

const TOKEN =
  /(?<comment>\/\/.*)|(?<template>`[^`]*`)|(?<string>"[^"]*")|(?<keyword>\b(?:const|export|for|from|function|import|let|of|return)\b)/g;

function template(text: string): CodeToken[] {
  return text
    .split(/(\$\{[^}]*\})/)
    .flatMap((part): CodeToken[] =>
      part.startsWith("${")
        ? highlightLine(part)
        : [{ kind: "string", text: part }],
    );
}

/**
 * One line of JavaScript split for colouring. Only as much of the language as the
 * marketing samples use: learner code is highlighted by Monaco, too heavy for a landing page.
 */
export function highlightLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let end = 0;
  for (const match of line.matchAll(TOKEN)) {
    if (match.index > end) {
      tokens.push({ kind: "plain", text: line.slice(end, match.index) });
    }
    const [text] = match;
    const groups = match.groups!;
    if (groups.template) tokens.push(...template(text));
    else {
      tokens.push({
        kind: groups.comment ? "comment" : groups.string ? "string" : "keyword",
        text,
      });
    }
    end = match.index + text.length;
  }
  if (end < line.length) tokens.push({ kind: "plain", text: line.slice(end) });
  return tokens;
}
