/**
 * Path to a file in public/, respecting Vite's `base`. Normal builds use base "/" (unchanged
 * paths); the overview copy published at trackmarg.in/transport/ is built with base "/transport/".
 */
export function publicUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
