/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_RETRY_COUNT?: string;
}

/** React's production builds as source text, by import specifier; see `vite.config.ts`. */
declare module "virtual:sandbox-vendor" {
  const sources: Record<string, string>;
  export default sources;
}
