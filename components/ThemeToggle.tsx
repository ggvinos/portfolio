"use client";

import { useLanguage } from "@/lib/context";
import { useTheme } from "@/hooks/useTheme";

/** Alternador claro/escuro. O ícone mostra para onde o clique leva. */
export default function ThemeToggle() {
  const { lang } = useLanguage();
  const { theme, toggle } = useTheme();
  const pt = lang === "pt";
  const label =
    theme === "dark"
      ? pt
        ? "Mudar para o tema claro"
        : "Switch to light theme"
      : theme === "light"
        ? pt
          ? "Mudar para o tema escuro"
          : "Switch to dark theme"
        : pt
          ? "Alternar tema"
          : "Toggle theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-theme-toggle
      className="flex min-h-11 min-w-11 items-center justify-center border border-default hover:border-[var(--text)]"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {theme === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
        )}
      </svg>
    </button>
  );
}
