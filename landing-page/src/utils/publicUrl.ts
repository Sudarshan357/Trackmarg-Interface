/**
 * Path to a file in public/, respecting Vite's `base`. Normal builds use base "/" (unchanged
 * paths); the overview copy published at trackmarg.in/landing-page/ is built with base "/landing-page/".
 */
export function publicUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
