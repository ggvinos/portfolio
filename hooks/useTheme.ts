"use client";
import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "theme";
const listeners = new Set<() => void>();

const systemDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

/** Tema que o script do <head> já aplicou; se faltar, cai no do sistema. */
function current(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return systemDark() ? "dark" : "light";
}

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // sem escolha salva, o site acompanha o sistema ao vivo
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (!stored()) apply(mq.matches ? "dark" : "light");
  };
  mq.addEventListener("change", onSystem);
  // mudança feita em outra aba
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) apply(stored() ?? (mq.matches ? "dark" : "light"));
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    mq.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Tema atual (`light` | `dark`) e o alternador. O servidor não sabe o tema,
 * então o primeiro valor é `null` até hidratar (o <html data-theme> já está
 * certo desde o script do <head>; só o ícone do botão espera).
 */
export function useTheme() {
  const theme = useSyncExternalStore<Theme | null>(subscribe, current, () => null);
  const toggle = useCallback(() => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* navegação privada: vale só nesta visita */
    }
    apply(next);
  }, []);
  return { theme, toggle };
}
