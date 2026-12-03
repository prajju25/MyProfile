import React from "react";
import { Theme, useTheme } from "../hooks/useTheme";
import Icon, { IconName } from "./Icons";

const OPTIONS: ReadonlyArray<{ theme: Theme; icon: IconName; label: string }> = [
  { theme: "dark", icon: "moon", label: "Dark theme" },
  { theme: "light", icon: "sun", label: "Light theme" },
];

/** Two-button dark / light switch shown in the header. */
const ThemeToggle = () => {
  const [theme, setTheme] = useTheme();
  return (
    <div className="theme-toggle" role="group" aria-label="Colour theme">
      {OPTIONS.map((o) => (
        <button
          key={o.theme}
          type="button"
          aria-label={o.label}
          title={o.label}
          aria-pressed={theme === o.theme}
          onClick={() => setTheme(o.theme)}
        >
          <Icon name={o.icon} size={17} />
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
