/// <reference types="vite/client" />

interface ImportMetaEnv {
  /// Formspree (or similar) form endpoint the demo-request modal posts to, e.g.
  /// https://formspree.io/f/xxxxxxxx. Unset shows a "not configured yet" fallback
  /// with a mailto link instead of attempting a request.
  readonly VITE_DEMO_FORM_ENDPOINT?: string;
  /// Platform overview "Get Started" opens: the landing page of the TrackMarg Transport app
  /// (trackmarg-transport-master). Unset falls back to https://transport.trackmarg.in.
  readonly VITE_TRANSPORT_APP_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
