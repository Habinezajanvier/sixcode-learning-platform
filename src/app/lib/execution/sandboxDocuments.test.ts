import { describe, expect, it } from "vitest";
import { LOOP_GUARD } from "./loopGuard";
import {
  consoleDocument,
  inlineScripts,
  linkedFiles,
  previewDocument,
} from "./sandboxDocuments";

const parse = (html: string) =>
  new DOMParser().parseFromString(html, "text/html");

describe("linkedFiles", () => {
  it("lists local scripts and stylesheets, not remote ones", () => {
    expect(
      linkedFiles(`
        <link rel="stylesheet" href="style.css">
        <link rel="stylesheet" href="https://cdn.example.com/x.css">
        <script src="./app.js"></script>
        <script src="//cdn.example.com/x.js"></script>`),
    ).toEqual({ scripts: ["./app.js"], styles: ["style.css"] });
  });
});

describe("previewDocument", () => {
  it("inlines local files and loads the bridge before the learner's code", () => {
    const doc = parse(
      previewDocument({
        html: '<html><head><link rel="stylesheet" href="style.css"></head><body><h1>Hi</h1><script src="app.js"></script></body></html>',
        scripts: new Map([["app.js", "console.log('app')"]]),
        styles: new Map([["style.css", "h1 { color: red }"]]),
      }),
    );

    const scripts = [...doc.querySelectorAll("script")];
    expect(scripts[0].textContent).toContain("sixcode:connect");
    expect(scripts.at(-1)?.textContent).toBe("console.log('app')");
    expect(doc.querySelector("script[src], link")).toBeNull();
    expect(doc.querySelector("style")?.textContent).toBe("h1 { color: red }");
    expect(doc.querySelector("h1")?.textContent).toBe("Hi");
  });

  it("gives a React app a root element and its imported CSS", () => {
    const doc = parse(
      previewDocument({
        html: null,
        scripts: new Map([["script", "render()"]]),
        styles: new Map([["", ".app {}"]]),
      }),
    );

    expect(doc.getElementById("root")).not.toBeNull();
    expect(doc.body.querySelector("script")?.textContent).toBe("render()");
    expect(doc.head.querySelector("style")?.textContent).toBe(".app {}");
  });

  it("keeps a closing tag in the learner's code from ending the script", () => {
    const doc = parse(
      previewDocument({
        html: null,
        scripts: new Map([["script", 'const s = "</script><b>escaped</b>";']]),
        styles: new Map(),
      }),
    );

    expect(doc.querySelector("b")).toBeNull();
  });
});

describe("inline scripts", () => {
  const html =
    '<script>let a = 1;</script><script type="module">let b;</script>' +
    '<script type="application/json">{}</script><script src="c.js"></script>';

  it("lists the inline scripts that run as JavaScript", () => {
    expect(inlineScripts(html)).toEqual(["let a = 1;", "let b;"]);
  });

  it("replaces them in order, leaving data blocks alone", () => {
    const doc = parse(
      previewDocument({
        html,
        scripts: new Map([["c.js", "c()"]]),
        styles: new Map(),
        inline: ["guarded(a)", "guarded(b)"],
      }),
    );
    const texts = [...doc.querySelectorAll("script")].map((s) => s.textContent);
    expect(texts.slice(1)).toEqual(["guarded(a)", "guarded(b)", "{}", "c()"]);
  });

  it("defines the loop guard before any learner code", () => {
    const doc = parse(
      previewDocument({ html: "", scripts: new Map(), styles: new Map() }),
    );
    expect(doc.querySelector("script")?.textContent).toContain(LOOP_GUARD);
  });
});

describe("consoleDocument", () => {
  it("holds only the bridge; the code arrives over the channel", () => {
    const doc = parse(consoleDocument());
    expect(doc.querySelectorAll("script")).toHaveLength(1);
    expect(doc.body.children).toHaveLength(0);
  });
});
