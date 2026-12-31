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
  receive = (data) => {
    if (started || !data || data.type !== "run" || typeof data.code !== "string") return;
    started = true;
    let worker;
    try {
      worker = new Worker(URL.createObjectURL(
        new Blob([${JSON.stringify(CONSOLE_WORKER)}], { type: "text/javascript" }),
      ));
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
    worker.onmessage = (event) => send(event.data);
    worker.onerror = (event) => {
      event.preventDefault();
      send({ type: "error", message: event.message });
      send({ type: "done" });
    };
    worker.postMessage(data.code);
  };
`;

const PREVIEW_MODE = `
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

interface PreviewParts {
  /** The learner's HTML, or `null` for a React app, which gets a `#root` element. */
  html: string | null;
  /** Ready-to-run code by `src`, as written in the HTML; `script` for a React app. */
  scripts: Map<string, string>;
  /** Stylesheet text by `href`, plus CSS that scripts imported under `""`. */
  styles: Map<string, string>;
}

/** The page a preview loads: the learner's HTML with its local files inlined and the bridge first. */
export function previewDocument({ html, scripts, styles }: PreviewParts) {
  const doc = new DOMParser().parseFromString(
    html ?? '<div id="root"></div>',
    "text/html",
  );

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
