import { parseSandboxMessage, type SandboxMessage } from "./sandboxProtocol";

interface SandboxOptions {
  /** The document to load, from `consoleDocument` or `previewDocument`. */
  document: string;
  /** Sent over the channel once connected; a console program's code. */
  code?: string;
  /** Where the iframe goes; a console sandbox is hidden wherever it is. */
  container: HTMLElement;
  visible: boolean;
  onMessage: (message: SandboxMessage) => void;
}

export interface Sandbox {
  /** Removes the iframe, which also ends any worker it started. */
  close: () => void;
}

/**
 * Loads a document in an iframe sandboxed to scripts only: no same-origin access, so
 * the learner's code can't read the app's DOM, storage or session, and no top-level
 * navigation, popups, forms or dialogs. The two sides talk over a private
 * MessageChannel, and every message is checked before use.
 */
export function openSandbox({
  document: source,
  code,
  container,
  visible,
  onMessage,
}: SandboxOptions): Sandbox {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.title = "Program preview";
  iframe.className = visible ? "size-full border-0 bg-white" : "hidden";
  if (!visible) iframe.setAttribute("aria-hidden", "true");

  const channel = new MessageChannel();
  channel.port1.onmessage = (event) => {
    const message = parseSandboxMessage(event.data);
    if (message) onMessage(message);
  };

  iframe.addEventListener(
    "load",
    () => {
      // The sandbox's origin is opaque, so "*" is the only target that reaches it;
      // the port, not the origin, is what keeps the channel private.
      iframe.contentWindow?.postMessage({ type: "sixcode:connect" }, "*", [
        channel.port2,
      ]);
      if (code !== undefined) channel.port1.postMessage({ type: "run", code });
    },
    { once: true },
  );
  iframe.srcdoc = source;
  container.append(iframe);

  return {
    close: () => {
      channel.port1.close();
      iframe.remove();
    },
  };
}
