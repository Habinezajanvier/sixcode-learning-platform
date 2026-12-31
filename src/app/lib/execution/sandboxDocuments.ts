import { LOOP_GUARD } from "./loopGuard";
import { PYTHON_WORKER } from "./pythonSandbox";

// Scripts that run inside the sandbox, written as plain strings: they must not
// depend on anything from the app, which the sandbox can't reach.

const HELPERS = `
  const LEVELS = ["log", "info", "warn", "error"];
  const format = (value) => {
    if (typeof value === "string") return value;
    if (value instanceof Error) return value.name + ": " + value.message;
    try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
  };
`;

// A dedicated worker inside the sandbox, so a long or endless loop never blocks a page.
const CONSOLE_WORKER = `${HELPERS}
  for (const level of LEVELS) {
    console[level] = (...args) =>
      postMessage({ type: "line", level, text: args.map(format).join(" ") });
  }
  onmessage = async (event) => {
    try {
      await new Function(event.data)();
    } catch (error) {
      postMessage({ type: "error", message: format(error) });
    }
    postMessage({ type: "done" });
  };
`;

const CONSOLE_MODE = `
  let started = false;
  const workerUrl = (source) =>
    URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const relay = (worker) => {
    worker.onmessage = (event) => send(event.data);
    worker.onerror = (event) => {
      event.preventDefault();
      // Without a message the error would be dropped and the run look like a success.
      send({ type: "error", message: event.message || "The program stopped unexpectedly." });
      send({ type: "done" });
    };
  };
  const runPython = (data) => {
    let worker;
    try {
      // Classic: browsers refuse module workers in an opaque origin, but allow import().
      worker = new Worker(workerUrl(${JSON.stringify(PYTHON_WORKER)}));
    } catch {
      send({ type: "unavailable", message: "This browser can't run Python here." });
      return;
    }
    relay(worker);
    worker.postMessage(data);
  };
  receive = (data) => {
    if (started || !data) return;
    if (data.type === "run-python") {
      started = true;
      return runPython(data);
    }
    if (data.type !== "run" || typeof data.code !== "string") return;
    started = true;
    let worker;
    try {
      worker = new Worker(workerUrl(${JSON.stringify(CONSOLE_WORKER)}));
    } catch {
      for (const level of LEVELS) {
        console[level] = (...args) =>
          send({ type: "line", level, text: args.map(format).join(" ") });
      }
      try { new Function(data.code)(); } catch (error) {
        send({ type: "error", message: format(error) });
      }
      send({ type: "done" });
      return;
    }
    relay(worker);
    worker.postMessage(data.code);
  };
`;

const PREVIEW_MODE = `
  // Guarded loops call this on every pass (see loopGuard.ts). One still going a
  // second into a stretch of script is broken out of, so the page stays usable.
  let sliceStart = 0;
  let inSlice = false;
  let reported = false;
  Object.defineProperty(window, ${JSON.stringify(LOOP_GUARD)}, {
    value: () => {
      const now = performance.now();
      if (!inSlice) {
        inSlice = true;
        reported = false;
        sliceStart = now;
        queueMicrotask(() => { inSlice = false; });
      }
      if (now - sliceStart < 1000) return false;
      if (!reported) {
        reported = true;
        send({ type: "error", message: "A loop ran for over a second without finishing, so it was stopped. Check that its condition becomes false." });
      }
      return true;
    },
  });
  for (const level of LEVELS) {
    const original = console[level].bind(console);
    console[level] = (...args) => {
      send({ type: "line", level, text: args.map(format).join(" ") });
      original(...args);
    };
  }
  // The sandbox blocks dialogs; say what they would have shown instead of failing silently.
  window.alert = (message) => send({ type: "line", level: "info", text: "alert: " + format(message ?? "") });
  window.confirm = (message) => { send({ type: "line", level: "info", text: "confirm: " + format(message ?? "") + " (answered Cancel)" }); return false; };
  window.prompt = (message) => { send({ type: "line", level: "info", text: "prompt: " + format(message ?? "") + " (answered nothing)" }); return null; };
  addEventListener("error", (event) =>
    send({ type: "error", message: event.error ? format(event.error) : event.message }));
  addEventListener("unhandledrejection", (event) =>
    send({ type: "error", message: "Unhandled promise rejection: " + format(event.reason) }));
  addEventListener("load", () => send({ type: "loaded" }));
`;

/**
 * The bridge between a sandbox and the page that opened it. It talks only through
 * the MessagePort the parent window hands over, so other frames can't join in.
 */
function bridge(mode: "console" | "preview") {
  return `(() => {
  ${HELPERS}
  let port = null;
  let receive = () => {};
  const queue = [];
  const send = (message) => {
    if (port) port.postMessage(message);
    else if (queue.length < 1000) queue.push(message);
  };
  addEventListener("message", (event) => {
    if (port || event.source !== window.parent || event.data?.type !== "sixcode:connect" || !event.ports[0]) return;
    port = event.ports[0];
    port.onmessage = (message) => receive(message.data);
    queue.splice(0).forEach((message) => port.postMessage(message));
  });
  ${mode === "console" ? CONSOLE_MODE : PREVIEW_MODE}
})();`;
}

// An inline script or style ends at the first closing tag, wherever it appears.
const safeScript = (code: string) => code.replace(/<\/(script)/gi, "<\\/$1");
const safeStyle = (css: string) => css.replace(/<\/(style)/gi, "<\\/$1");

/** The document a console program runs from; the code arrives over the channel. */
export function consoleDocument() {
  return `<!DOCTYPE html><html><head><script>${bridge("console")}</script></head><body></body></html>`;
}

const isLocal = (url: string) => !/^([a-z][a-z\d+.-]*:|\/\/)/i.test(url);

/** The local scripts and stylesheets an HTML file links to, as paths beside it. */
export function linkedFiles(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const local = (urls: (string | null)[]) =>
    urls.filter((url): url is string => !!url && isLocal(url));
  return {
    scripts: local(
      [...doc.querySelectorAll("script[src]")].map((s) =>
        s.getAttribute("src"),
      ),
    ),
    styles: local(
      [...doc.querySelectorAll('link[rel~="stylesheet"][href]')].map((l) =>
        l.getAttribute("href"),
      ),
    ),
  };
}

const JS_TYPES = new Set([
  "",
  "text/javascript",
  "application/javascript",
  "module",
]);

/** The page's inline scripts that run as JavaScript, in document order. */
const inlineScriptElements = (doc: Document) =>
  [...doc.querySelectorAll("script:not([src])")].filter((script) =>
    JS_TYPES.has((script.getAttribute("type") ?? "").trim().toLowerCase()),
  );

/** The code of an HTML file's inline scripts, in order, to guard before they run. */
export function inlineScripts(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return inlineScriptElements(doc).map((script) => script.textContent ?? "");
}

interface PreviewParts {
  /** The learner's HTML, or `null` for a React app, which gets a `#root` element. */
  html: string | null;
  /** Ready-to-run code by `src`, as written in the HTML; `script` for a React app. */
  scripts: Map<string, string>;
  /** Stylesheet text by `href`, plus CSS that scripts imported under `""`. */
  styles: Map<string, string>;
  /** Replacements for the inline scripts, in `inlineScripts` order. */
  inline?: string[];
}

/** The page a preview loads: the learner's HTML with its local files inlined and the bridge first. */
export function previewDocument({
  html,
  scripts,
  styles,
  inline = [],
}: PreviewParts) {
  const doc = new DOMParser().parseFromString(
    html ?? '<div id="root"></div>',
    "text/html",
  );

  // Before the linked scripts are inlined, so only the learner's own inline ones count.
  inlineScriptElements(doc).forEach((script, index) => {
    if (inline[index] !== undefined) {
      script.textContent = safeScript(inline[index]);
    }
  });

  for (const link of doc.querySelectorAll<HTMLLinkElement>(
    'link[rel~="stylesheet"][href]',
  )) {
    const css = styles.get(link.getAttribute("href") ?? "");
    if (css === undefined) continue;
    const style = doc.createElement("style");
    style.textContent = safeStyle(css);
    link.replaceWith(style);
  }
  for (const script of doc.querySelectorAll<HTMLScriptElement>("script[src]")) {
    const code = scripts.get(script.getAttribute("src") ?? "");
    if (code === undefined) continue;
    const inline = doc.createElement("script");
    inline.textContent = safeScript(code);
    script.replaceWith(inline);
  }
  if (html === null) {
    const script = doc.createElement("script");
    script.textContent = safeScript(scripts.get("script") ?? "");
    doc.body.append(script);
  }

  const imported = styles.get("");
  if (imported) {
    const style = doc.createElement("style");
    style.textContent = safeStyle(imported);
    doc.head.append(style);
  }
  const bridgeScript = doc.createElement("script");
  bridgeScript.textContent = bridge("preview");
  doc.head.prepend(bridgeScript);

  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}
