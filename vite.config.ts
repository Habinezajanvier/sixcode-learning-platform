import { readFileSync } from "fs";
import { createRequire } from "module";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

/**
 * `virtual:sandbox-vendor`: React's production CommonJS builds as source text, keyed
 * by import specifier, so the browser runner can bundle learner React code without a
 * CDN. Resolved through Node, so it works whatever the package manager's layout.
 */
function sandboxVendor(): Plugin {
  const id = "virtual:sandbox-vendor";
  return {
    name: "sixcode-sandbox-vendor",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(resolved) {
      if (resolved !== `\0${id}`) return;
      const packageDir = (name: string, from = import.meta.url) =>
        path.dirname(createRequire(from).resolve(`${name}/package.json`));
      const reactDir = packageDir("react");
      const domDir = packageDir("react-dom");
      const schedulerDir = packageDir(
        "scheduler",
        path.join(domDir, "package.json"),
      );
      const read = (dir: string, file: string) =>
        readFileSync(path.join(dir, "cjs", file), "utf8");
      return `export default ${JSON.stringify({
        react: read(reactDir, "react.production.js"),
        "react/jsx-runtime": read(reactDir, "react-jsx-runtime.production.js"),
        "react/jsx-dev-runtime": read(
          reactDir,
          "react-jsx-dev-runtime.production.js",
        ),
        "react-dom": read(domDir, "react-dom.production.js"),
        "react-dom/client": read(domDir, "react-dom-client.production.js"),
        scheduler: read(schedulerDir, "scheduler.production.js"),
      })};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sandboxVendor()],
  worker: { format: "es", plugins: () => [sandboxVendor()] },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  assetsInclude: ["**/*.svg", "**/*.csv"],
});
