import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const isDark = () => document.documentElement.classList.contains("dark");

/** Current theme plus a setter that remembers the visitor's choice on this device. */
export function useTheme() {
  // The server always renders the light snapshot; React swaps to the real one after hydration.
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const setTheme = (theme: Theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage blocked: the choice still applies until the page is reloaded.
    }
    listeners.forEach((l) => l());
  };
  const theme: Theme = dark ? "dark" : "light";
  return { theme, setTheme };
}
