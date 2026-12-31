// Runs inside the sandbox as a classic worker, written as a plain string like the
// other sandbox scripts. Pyodide arrives as data and is served from memory, so it
// loads inside the sandbox whatever the app's host allows across origins.

const HOME = "/home/pyodide/";

export const PYTHON_WORKER = `
const HOME = ${JSON.stringify(HOME)};
const INDEX = "https://pyodide.invalid/";
const post = (message) => postMessage(message);

// Keeps the learner's own frames: Pyodide's internals mean nothing to them.
const traceback = (text) => {
  const out = [];
  let keep = true;
  for (const line of text.trimEnd().split("\\n")) {
    if (line.startsWith('  File "')) keep = line.includes('"' + HOME);
    else if (!line.startsWith("  ")) keep = true;
    if (keep) out.push(line.split(HOME).join(""));
  }
  let message = out.join("\\n");
  // Pyodide suggests installing the package, which this runner can't do.
  const cut = message.search(/\\nThe module '[^']+' is included in the Pyodide distribution/);
  if (cut !== -1) {
    message = message.slice(0, cut) + "\\nOnly Python's standard library is available in the browser.";
  }
  return message.endsWith("EOFError: EOF when reading a line")
    ? message + "\\ninput() has nothing to read when Python runs in the browser."
    : message;
};

async function start({ runtime }) {
  // Pyodide refuses classic workers, detected by a working importScripts; this one
  // loads every module through import() instead, so it does without.
  self.importScripts = () => {
    throw new TypeError("importScripts isn't available here");
  };
  const assets = new Map([
    [INDEX + "pyodide.asm.wasm", ["application/wasm", runtime.wasm]],
    [INDEX + "python_stdlib.zip", ["application/zip", runtime.stdlib]],
  ]);
  const network = fetch.bind(self);
  self.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    const asset = assets.get(url);
    return asset
      ? Promise.resolve(new Response(asset[1], { headers: { "Content-Type": asset[0] } }))
      : network(input, init);
  };
  const moduleUrl = (text) =>
    URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
  const { default: createPyodideModule } = await import(moduleUrl(runtime.asm));
  const { loadPyodide } = await import(moduleUrl(runtime.loader));
  return loadPyodide({
    indexURL: INDEX,
    lockFileContents: runtime.lock,
    createPyodideModule,
    stdin: () => null,
    stdout: () => {},
    stderr: () => {},
  });
}

onmessage = async ({ data }) => {
  let pyodide;
  try {
    pyodide = await start(data);
  } catch {
    post({ type: "unavailable", message: "Python didn't start. Check your connection, then run again." });
    return;
  }
  pyodide.setStdout({ batched: (text) => post({ type: "line", level: "log", text }) });
  pyodide.setStderr({ batched: (text) => post({ type: "line", level: "error", text }) });

  for (const file of data.files) {
    let dir = HOME.slice(0, -1);
    for (const part of file.path.split("/").slice(0, -1)) {
      dir += "/" + part;
      try { pyodide.FS.mkdir(dir); } catch { /* already there */ }
    }
    pyodide.FS.writeFile(HOME + file.path, file.content);
  }
  const entry = HOME + data.entry;
  pyodide.pyimport("sys").path.insert(0, entry.split("/").slice(0, -1).join("/"));

  post({ type: "started" });
  try {
    const code = data.files.find((file) => file.path === data.entry)?.content ?? "";
    await pyodide.runPythonAsync(code, { filename: entry });
  } catch (error) {
    post({ type: "error", message: traceback(String(error?.message ?? error)) });
  }
  post({ type: "done" });
};
`;
