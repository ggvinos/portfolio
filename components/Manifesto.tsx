"use client";

import { useLanguage } from "@/lib/context";

/**
 * Princípio de trabalho: a frase inteira, em tipografia editorial. Em lg+ a
 * seção é alta e o texto fica fixo no centro da tela enquanto a lua
 * (MoonFinale) cresce atrás dele, vira o fundo e sai pelo topo. A seção é
 * transparente de propósito: a lua vive numa camada abaixo do texto.
 *
 * `--lua-dark` (0 a 1) vem da MoonFinale na aparência "escuro": escurece o
 * fundo da faixa e clareia o texto junto com o scroll. Em 0 as cores são as
 * mesmas do resto do site.
 */
const ink =
  "rgb(calc(13 + 242 * var(--lua-dark, 0)) calc(13 + 242 * var(--lua-dark, 0)) calc(13 + 242 * var(--lua-dark, 0)))";
const muted =
  "rgb(calc(89 + 121 * var(--lua-dark, 0)) calc(89 + 121 * var(--lua-dark, 0)) calc(89 + 121 * var(--lua-dark, 0)))";

// estrelas fixas (posições determinísticas, sem Math.random no render)
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  const q = (v: number) => Math.round(v * 100) / 100;
  return { x: q(r(1) * 100), y: q(r(2) * 100), s: r(3) < 0.15 ? 1.6 : 0.9, o: q(0.25 + r(4) * 0.55) };
});

function Cross({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="-20 -20 40 40" className={`absolute h-8 w-8 ${className}`}>
      <line x1="-16" x2="16" y1="0" y2="0" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="0" x2="0" y1="-16" y2="16" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Manifesto() {
  const { t, lang } = useLanguage();
  const [lead, ...rest] = t.hero.tagline.split(". ");
  return (
    <section
      id="principio"
      aria-label={lang === "en" ? "Principle" : "Princípio"}
      className="relative py-24 sm:py-32 lg:min-h-[240vh] lg:py-0"
    >
      {/* fundo escuro da aparência "escuro"; fica abaixo da lua (-z-[2] < -z-[1]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-[2] bg-[#0d0d0d]"
        style={{ opacity: "var(--lua-dark, 0)" }}
      />
      <div className="relative lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:items-center lg:justify-center">
        {/* elementos do céu: só aparecem quando a faixa escurece */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{ opacity: "var(--lua-dark, 0)", color: "rgba(255,255,255,0.45)" }}
        >
          <svg className="absolute inset-0 h-full w-full" focusable="false">
            {STARS.map((st, i) => (
              <circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.s} fill="#fff" opacity={st.o} />
            ))}
          </svg>
          <Cross className="left-[15%] top-[61%]" />
          <Cross className="right-[8%] top-[61%]" />
          <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 pb-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: "rgba(255,255,255,0.55)" }}>
              scroll
            </span>
            <span className="h-14 w-px bg-white/40" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="mx-auto mb-10 h-14 w-px opacity-30"
          style={{ background: `linear-gradient(to bottom, transparent, ${ink})` }}
        />
        <div className="mx-auto max-w-5xl px-6 text-center">
          <p
            className="mb-8 flex items-center justify-center gap-4 font-mono text-xs uppercase tracking-[0.3em]"
            style={{ color: muted }}
          >
            <span aria-hidden="true" className="h-px w-10 opacity-25" style={{ background: ink }} />
            // {lang === "en" ? "principle" : "princípio"}
            <span aria-hidden="true" className="h-px w-10 opacity-25" style={{ background: ink }} />
          </p>
          <p
            className="text-balance font-bold leading-[1.02] tracking-tight"
            style={{
              color: ink,
              fontSize: "clamp(2.1rem, 6.4vw, 4.9rem)",
              textShadow: "0 0 32px rgba(0,0,0, calc(0.7 * var(--lua-dark, 0)))",
            }}
          >
            {lead.replace(/\.$/, "")}.
          </p>
          <p
            className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-relaxed sm:text-xl"
            style={{ color: muted }}
          >
            {rest.join(". ")}
          </p>
        </div>
      </div>
    </section>
  );
}
