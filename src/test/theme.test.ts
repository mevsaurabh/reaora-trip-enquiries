import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyInitialTheme, THEME_KEY } from "@/lib/theme";

function devicePrefersDark(dark: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: dark, media: query }));
}

const isDark = () => document.documentElement.classList.contains("dark");

describe("site theme on page load", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("follows the device setting on a first visit", () => {
    devicePrefersDark(true);
    applyInitialTheme(THEME_KEY);
    expect(isDark()).toBe(true);

    devicePrefersDark(false);
    applyInitialTheme(THEME_KEY);
    expect(isDark()).toBe(false);
  });

  it("keeps the visitor's saved choice over the device setting", () => {
    devicePrefersDark(true);
    window.localStorage.setItem(THEME_KEY, "light");
    applyInitialTheme(THEME_KEY);
    expect(isDark()).toBe(false);

    devicePrefersDark(false);
    window.localStorage.setItem(THEME_KEY, "dark");
    applyInitialTheme(THEME_KEY);
    expect(isDark()).toBe(true);
  });
});
