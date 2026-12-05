"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValue } from "motion/react";
import { useLanguage } from "@/lib/context";
import MoonSphere from "@/components/MoonSphere";
import { FINAL_SPIN } from "@/components/MoonFinale";

/**
 * Princípio de trabalho, numa faixa SEMPRE preta. A lua desta faixa é
 * estática: em lg+ ela só aparece quando a MoonFinale chega (a MoonFinale liga a opacidade),
 * no mesmo tamanho, posição e giro; dali em diante não se mexe e sai junto
 * com a faixa. Abaixo de lg (ou com "menos movimento") ela já está aqui.
 *
 * Em lg+ a faixa tem a altura da tela (é a terceira parada do scroll guiado):
 * nada de trecho "morto" fixo, um gesto da roda já leva para a seção seguinte.
 */

// estrelas fixas (posições determinísticas, arredondadas para hidratar igual):
// muitas e pequenas, poucas maiores, como na referência
const STARS = Array.from({ length: 170 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  const q = (v: number) => Math.round(v * 100) / 100;
  const big = r(3) < 0.08;
  return { x: q(r(1) * 100), y: q(r(2) * 100), s: big ? 1.3 : q(0.5 + r(5) * 0.4), o: q(big ? 0.85 : 0.2 + r(4) * 0.5) };
});
// raio da lua da faixa (metade da largura do slot, por breakpoint, em --moon-r);
// as estrelas não aparecem sobre ela. Em lg+ precisa bater com finalMoon.
const MOON_R = "var(--moon-r)";

function Cross({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="-20 -20 40 40" className={`absolute h-8 w-8 ${className}`}>
      <line x1="-16" x2="16" y1="0" y2="0" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="0" x2="0" y1="-16" y2="16" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Cabeçalho escuro enquanto a faixa preta está sob ele. */
function useDarkHeader(section: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const under = r.top <= 64 && r.bottom > 64;
      document.documentElement.toggleAttribute("data-lua-dark", under);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.documentElement.removeAttribute("data-lua-dark");
    };
  }, [section]);
}

export default function Manifesto() {
  const { t, lang } = useLanguage();
  const [lead, ...rest] = t.hero.tagline.split(". ");
  const ref = useRef<HTMLElement>(null);
  useDarkHeader(ref);
  const still = useMotionValue(FINAL_SPIN);
  const full = useMotionValue(1);
  // a Moon trabalha em px: mede o espaço da lua e repassa o diâmetro
  const slot = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize(Math.round(el.offsetWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="principio"
      aria-label={lang === "en" ? "Principle" : "Princípio"}
      className="relative text-white lg:min-h-screen"
    >
      {/* fundo preto abaixo da lua viajante (-z-[2] < -z-[1]) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[2] bg-[var(--bg-deep)]" />

      <div className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden py-24 [--moon-r:min(47vw,40svh)] lg:sticky lg:top-0 lg:h-screen lg:py-0 lg:[--moon-r:min(31vw,49.5vh)]">
        {/* céu estrelado, atrás da lua */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{
            WebkitMaskImage: `radial-gradient(circle at 50% 52%, transparent 0, transparent ${MOON_R}, #000 calc(${MOON_R} + 2px))`,
            maskImage: `radial-gradient(circle at 50% 52%, transparent 0, transparent ${MOON_R}, #000 calc(${MOON_R} + 2px))`,
          }}
        >
          {STARS.map((st, i) => (
            <circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.s} fill="#fff" opacity={st.o} />
          ))}
        </svg>

        {/* lua estática da faixa: mesmo tamanho e centro que a MoonFinale usa na chegada */}
        <div
          ref={slot}
          aria-hidden="true"
          data-moon-slot
          className="pointer-events-none absolute left-1/2 aspect-square w-[calc(2*var(--moon-r))] -translate-x-1/2 lg:w-[min(62%,99vh)] -translate-y-1/2"
          style={{ top: "52%" }}
        >
          {size > 0 && <MoonSphere size={size} spin={still} look={full} />}
        </div>

        {/* cruzes e "scroll", por cima da lua */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ color: "rgba(255,255,255,0.45)" }}>
          <Cross className="left-[15%] top-[61%] hidden lg:block" />
          <Cross className="right-[8%] top-[61%] hidden lg:block" />
          <div className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">scroll</span>
            <span className="h-14 w-px bg-white/40" />
          </div>
        </div>

        <div aria-hidden="true" className="relative mx-auto mb-10 h-14 w-px bg-gradient-to-b from-transparent to-white/40" />
        <div className="relative isolate mx-auto max-w-5xl px-6 text-center">
          {/* esfumado preto atrás do texto: separa a frase da textura da lua */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-12 -z-10 opacity-70 sm:-inset-x-16 sm:-inset-y-24 sm:opacity-100"
            style={{
              background:
                "radial-gradient(closest-side, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.7) 40%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0) 100%)",
              filter: "blur(18px)",
            }}
          />
          <p className="mb-8 flex items-center justify-center gap-4 font-mono text-xs uppercase tracking-[0.3em] text-white/70">
            <span aria-hidden="true" className="h-px w-10 bg-white/30" />
            // {lang === "en" ? "principle" : "princípio"}
            <span aria-hidden="true" className="h-px w-10 bg-white/30" />
          </p>
          <p
            className="text-balance font-bold leading-[1.02] tracking-tight text-white"
            style={{ fontSize: "clamp(2.1rem, 6.4vw, 4.9rem)", textShadow: "0 0 32px rgba(0,0,0,0.7)" }}
          >
            {lead.replace(/\.$/, "")}.
          </p>
          <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-white/75 sm:text-xl">
            {rest.join(". ")}
          </p>
        </div>
      </div>
    </section>
  );
}
