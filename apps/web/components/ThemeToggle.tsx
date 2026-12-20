"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      className={`studio-toggle ${showLabel ? "w-full justify-start px-3" : "w-11 justify-center"}`}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon className="dark:hidden" size={18} aria-hidden />
      <Sun className="hidden dark:block" size={18} aria-hidden />
      <span className={showLabel ? "" : "sr-only"}>
        <span className="dark:hidden">Switch to dark mode</span>
        <span className="hidden dark:inline">Switch to light mode</span>
      </span>
    </button>
  );
}
