"use client";

import { useLanguage } from "@/lib/context";

/**
 * Princípio de trabalho: a frase inteira, em tipografia editorial, no ritmo
 * visual do Hero (rótulo com filetes, eixo vertical, cruzes). Fica fora do
 * container da lua para não mexer na coreografia do Hero + Sobre.
 */
export default function Manifesto() {
  const { t, lang } = useLanguage();
  const [lead, ...rest] = t.hero.tagline.split(". ");
  return (
    <section
      id="principio"
      aria-label={t.hero.label.replace("// ", "")}
      className="relative bg-page py-24 sm:py-32"
    >
      <div aria-hidden="true" className="mx-auto mb-10 h-14 w-px bg-gradient-to-b from-transparent to-[var(--text)]/30" />
      <div className="mx-auto max-w-5xl px-6 text-center">
        <p className="mb-8 flex items-center justify-center gap-4 font-mono text-xs uppercase tracking-[0.3em] text-muted">
          <span aria-hidden="true" className="h-px w-10 bg-[var(--text)]/25" />
          // {lang === "en" ? "principle" : "princípio"}
          <span aria-hidden="true" className="h-px w-10 bg-[var(--text)]/25" />
        </p>
        <p className="text-balance font-bold leading-[1.02] tracking-tight text-primary" style={{ fontSize: "clamp(2.1rem, 6.4vw, 4.9rem)" }}>
          {lead.replace(/\.$/, "")}.
        </p>
        <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-muted sm:text-xl">
          {rest.join(". ")}
        </p>
      </div>
      <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute right-[8%] top-1/2 hidden h-10 w-10 -translate-y-1/2 lg:block" viewBox="-20 -20 40 40">
        <line x1="-18" x2="18" y1="0" y2="0" stroke="rgba(13,13,13,0.32)" />
        <line x1="0" x2="0" y1="-18" y2="18" stroke="rgba(13,13,13,0.32)" />
      </svg>
    </section>
  );
}
