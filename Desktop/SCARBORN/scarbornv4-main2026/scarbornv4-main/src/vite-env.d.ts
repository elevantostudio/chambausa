/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly __BUILD_ID__?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
