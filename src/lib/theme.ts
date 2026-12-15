export const THEME_KEY = "riaora-theme";

export type Theme = "light" | "dark";

/**
 * Applies the visitor's theme to <html>: their saved choice if they made one, otherwise their
 * device setting. Self-contained on purpose: it is also inlined into the page head (see
 * themeInitScript) so the right colours are set before the first paint.
 */
export function applyInitialTheme(key: string): void {
  try {
    const saved = window.localStorage.getItem(key);
    const dark =
      saved === "dark" ||
      (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  } catch {
    // Storage can be blocked (private mode); the site then stays in light mode.
  }
}

export const themeInitScript = `(${applyInitialTheme.toString()})(${JSON.stringify(THEME_KEY)});`;
