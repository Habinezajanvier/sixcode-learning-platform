/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_RETRY_COUNT?: string;
  /** The SixCode platform's create-account page; without it, no sign-up link shows. */
  readonly VITE_SIX_CODE_URL?: string;
}

/** React's production builds as source text, by import specifier; see `vite.config.ts`. */
declare module "virtual:sandbox-vendor" {
  const sources: Record<string, string>;
  export default sources;
}
