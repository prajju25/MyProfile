import { useCallback, useEffect } from "react";
import { usePersistentState } from "./usePersistentState";

export type Theme = "dark" | "light";
export const THEMES: ReadonlyArray<Theme> = ["dark", "light"];

const STORAGE_KEY = "pk-theme";
// Browser UI colour (mobile address bar) per theme — matches --void.
const META_COLOR: Record<Theme, string> = { dark: "#06070D", light: "#F3F5FB" };
const FADE_MS = 400;

/** Writes the theme onto <html data-theme> (the CSS tokens key off it) and the theme-color meta. */
const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  if (theme === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOR[theme]);
};

/** The site colour theme, remembered across visits. Dark is the default. */
export const useTheme = () => {
  const [theme, setStored] = usePersistentState<Theme>(STORAGE_KEY, "dark", THEMES);

  useEffect(() => applyTheme(theme), [theme]);

  const setTheme = useCallback(
    (next: Theme) => {
      // Briefly enable colour transitions so the switch fades rather than snaps.
      const root = document.documentElement;
      root.classList.add("theme-anim");
      window.setTimeout(() => root.classList.remove("theme-anim"), FADE_MS);
      setStored(next);
    },
    [setStored]
  );

  return [theme, setTheme] as const;
};
