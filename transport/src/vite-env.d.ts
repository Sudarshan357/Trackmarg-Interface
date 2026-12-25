/// <reference types="vite/client" />

interface ImportMetaEnv {
  /// TrackMarg hub (repo root): "Exit to TrackMarg" in the header, and where the landing page's
  /// Sign In / Launch App go to pick a system. Unset falls back to https://trackmarg.in.
  readonly VITE_TRACKMARG_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
