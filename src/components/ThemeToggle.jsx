"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

export default function ThemeToggle() {
  const t = useTranslations("ThemeToggle");
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const current = theme === "system" ? resolvedTheme : theme;
  const isDark = current === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex items-center gap-2 rounded-xl border border-border
                 bg-surface px-3 py-2 hover:bg-main/40 transition"
      aria-label={t("aria")}
    >
      {isDark ? (
        <Sun className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
      ) : (
        <Moon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
      )}
      <span className="hidden sm:inline text-sm font-semibold text-primary">
        {t("label")}
      </span>
    </button>
  );
}
