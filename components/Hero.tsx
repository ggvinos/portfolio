"use client";

import { useLanguage } from "@/lib/context";
import Particles from "@/components/Particles";
import AnimatedStars from "@/components/AnimatedStars";
import HeroAtmosphere from "@/components/HeroAtmosphere";
import { useLayoutEffect, useRef, useState } from "react";
import { useScrollRecede } from "@/hooks/useScrollFx";

const TOOLS = [
  "Cypress", "Playwright", "Postman", "Appium", "pytest", "k6",
  "Python", "JavaScript", "TypeScript", "SQL", "Git", "GitLab CI",
  "GitHub Actions", "Docker", "Jira", "Figma", "React", "Next.js",
  "Tailwind", "Vercel", "REST API", "JSON Schema", "JWT", "Claude API",
];

const doubled = [...TOOLS, ...TOOLS];

/**
 * Tempos da entrada em camadas. O nome vem primeiro e sozinho; o mundo
 * (fundo, partículas, glow) só chega depois que o texto assentou.
 */
const T = {
  name: "0s",
  label: "0s",
  subtitle: "0s",
  tagline: "0s",
  world: "0.3s",
  marquee: "0.3s",
  ctas: "0s",
  hint: "2.7s",
  corners: "3s",
};

const fadeIn = (delay: string) => ({
  animationDelay: delay,
  animationFillMode: "both" as const,
});

const clamp = (min: number, v: number, max: number) => Math.min(Math.max(v, min), max);
const GAP = 28;

/**
 * Folgas do marquee: mede a borda de cada lua na altura do marquee e recua
 * o marquee para nunca encostar nelas. Fórmulas espelham o posicionamento
 * das luas (HeroAboutJourney em lg+, HeroAtmosphere abaixo de lg e no canto
 * superior direito). Se sobrar pouco espaço, esconde o marquee.
 */
function useMarqueeInset(
  hero: React.RefObject<HTMLElement | null>,
  frame: React.RefObject<HTMLElement | null>,
) {
  const [inset, setInset] = useState({ ml: 0, mr: 0, hide: false });
  useLayoutEffect(() => {
    const measure = () => {
      const h = hero.current;
      const f = frame.current;
      if (!h || !f) return;
      const hr = h.getBoundingClientRect();
      const fr = f.getBoundingClientRect();
      const w = window.innerWidth;
      const vh = window.innerHeight;
      const top = fr.top - hr.top;
      const bottom = top + 40;
      // distância vertical da faixa ao centro da lua (0 se o centro estiver dentro dela)
      const dist = (cy: number) => (cy < top ? top - cy : cy > bottom ? cy - bottom : 0);
      let ml = 0;
      let mr = 0;
      // lua inferior esquerda
      let cx: number, cy: number, r: number;
      if (w >= 1024) {
        r = 260;
        cx = -0.1 * w + 260;
        cy = 1.2 * vh - 260;
      } else {
        const s = clamp(210, 0.58 * w, 400);
        r = s / 2;
        cx = 0;
        cy = hr.height + 0.14 * s;
      }
      let d = dist(cy);
      if (d < r) ml = Math.max(ml, cx + Math.sqrt(r * r - d * d) + GAP - fr.left);
      // lua superior direita (md+)
      if (w >= 768) {
        const s2 = clamp(250, 0.27 * w, 470);
        r = s2 / 2;
        cx = 1.1 * hr.width - r;
        cy = -0.08 * hr.height + r;
        d = dist(cy);
        if (d < r) mr = Math.max(mr, fr.right - (cx - Math.sqrt(r * r - d * d) - GAP));
      }
      ml = Math.max(0, Math.round(ml));
      mr = Math.max(0, Math.round(mr));
      const room = fr.width - ml - mr;
      setInset((p) =>
        p.ml === ml && p.mr === mr && p.hide === room < 180 ? p : { ml, mr, hide: room < 180 },
      );
    };
    measure();
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    if (hero.current) ro.observe(hero.current);
    document.fonts?.ready.then(measure);
    return () => {
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, [hero, frame]);
  return inset;
}

export default function Hero() {
  const { t } = useLanguage();
  const content = useScrollRecede<HTMLDivElement>();
  const heroRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const inset = useMarqueeInset(heroRef, frameRef);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative flex flex-col items-center justify-center w-full min-h-[640px] sm:min-h-[760px] lg:min-h-screen overflow-hidden"
    >
      {/* camadas de ambiente: entram por último, ao redor do nome já posto */}
      <div
        className="absolute inset-0 z-0"
        style={{ animation: "fade-in-ambient 1.2s ease both", animationDelay: T.world }}
      >
        <HeroAtmosphere />

        {/* claro: partículas escuras caindo; escuro: céu estrelado em movimento */}
        <Particles className="particles-layer absolute inset-0 z-[1]" quantity={80} staticity={40} />
        <AnimatedStars density={0.8} className="stars-dark-only absolute inset-0 z-[1]" />

        <div
          className="hidden md:block absolute top-[72px] left-0 right-0 h-px z-[2] animate-glow"
          style={{ background: "linear-gradient(90deg, transparent 0%, rgba(var(--fg-rgb),0.25) 50%, transparent 100%)" }}
        />
        <div
          className="hidden md:block absolute bottom-0 left-0 right-0 h-px z-[2] animate-glow"
          style={{
            background: "linear-gradient(90deg, transparent 0%, rgba(var(--fg-rgb),0.25) 50%, transparent 100%)",
            animationDelay: "0.4s",
          }}
        />
      </div>

      {/* conteúdo: recua ao rolar */}
      <div
        ref={content}
        className="relative z-[3] w-full max-w-6xl mx-auto px-6 min-w-0 flex flex-col items-center text-center py-24 will-change-transform"
      >
        <p
          className="mb-6 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.3em] text-muted animate-fade-in"
          style={fadeIn(T.label)}
        >
          <span aria-hidden="true" className="hidden h-px w-10 bg-[var(--text)]/25 sm:block lg:w-16" />
          {t.hero.label}
          <span aria-hidden="true" className="hidden h-px w-10 bg-[var(--text)]/25 sm:block lg:w-16" />
        </p>

        <h1
          className="font-bold tracking-tight text-primary text-edge-outline"
          style={{
            fontSize: "clamp(2.65rem, 10vw, 7rem)",
            lineHeight: 0.95,
            animationDelay: T.name,
            animationFillMode: "both",
          }}
        >
          {t.hero.name}
        </h1>

        <p
          className="mt-6 font-mono text-sm sm:text-lg text-primary tracking-widest animate-fade-in"
          style={fadeIn(T.subtitle)}
        >
          {t.hero.subtitle}
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 animate-fade-in" style={fadeIn(T.ctas)}>
          <a href="#projects" className="px-6 py-3 bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-85 transition-opacity">
            {t.hero.cta_primary}
          </a>
          <a
            href="/cv-vinicios-ferreira.pdf"
            download="Vinicios-Ferreira-CV.pdf"
            className="inline-flex items-center gap-2 px-6 py-3 border border-[var(--border)] text-muted text-sm font-medium hover:border-[var(--text)] hover:text-[var(--text)] transition-colors"
          >
            {t.contact.cv_label}
            <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2v8m0 0L4.75 6.75M8 10l3.25-3.25M2.5 13.5h11" />
            </svg>
          </a>
        </div>

        {/* marquee: confinado entre as luas (ver .hero-marquee em globals.css).
            No celular ocupa a largura do container, sem sair para os lados. */}
        <div
          aria-hidden="true"
          ref={frameRef}
          className="relative mt-10 w-full min-w-0 animate-fade-in"
          style={fadeIn(T.marquee)}
        >
          <div
            className="hero-marquee relative px-3"
            style={
              {
                "--hero-ml": `${inset.ml}px`,
                "--hero-mr": `${inset.mr}px`,
                visibility: inset.hide ? "hidden" : "visible",
              } as React.CSSProperties
            }
          >
            {/* colchetes nas pontas, como na referência */}
            <span className="absolute left-0 top-0 bottom-0 w-1.5 border-y border-l border-[var(--text)]/30" />
            <span className="absolute right-0 top-0 bottom-0 w-1.5 border-y border-r border-[var(--text)]/30" />
            {/* A faixa de chips vai em posição absoluta dentro de uma caixa de altura
                fixa: assim ela não entra no cálculo de largura intrínseca do grid
                (HeroAboutJourney), que senão cresce até 1152px e estoura o celular. */}
            <div className="hero-marquee-track relative h-10 overflow-hidden">
              <div className="absolute left-0 top-0 flex gap-3 w-max py-1 animate-marquee">
                {doubled.map((tool, i) => (
                  <span key={i} className="font-mono text-[11px] text-muted border border-[var(--border)] px-3 py-1.5 whitespace-nowrap hover:text-[var(--text)] hover:border-[var(--text)] transition-colors duration-150">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[3] animate-fade-in" style={fadeIn(T.hint)}>
        <div className="flex flex-col items-center gap-2">
          <span className="font-mono text-[10px] text-muted tracking-widest uppercase">scroll</span>
          <div className="w-px h-8" style={{ background: "linear-gradient(to bottom, var(--muted), transparent)" }} />
        </div>
      </div>

      {/* assinatura pessoal: canto inferior esquerdo, só a partir de sm */}
      <div
        className="hidden sm:block absolute bottom-10 left-6 z-[3] animate-fade-in"
        style={fadeIn(T.corners)}
      >
        {t.hero.values.map((word) => (
          <p key={word} className="font-mono text-[11px] font-semibold tracking-wide text-primary leading-tight">
            {word}
          </p>
        ))}
        <div className="mt-2 h-px w-10 bg-[var(--text)]" />
      </div>

      {/* coordenadas: canto inferior direito, só a partir de sm */}
      <div
        className="hidden sm:block absolute bottom-10 right-6 z-[3] text-right animate-fade-in"
        style={fadeIn(T.corners)}
      >
        <p className="font-mono text-[11px] text-muted leading-tight">BR - 48.8° W</p>
        <p className="font-mono text-[11px] text-muted leading-tight">SC - 27.6° S</p>
        <div className="ml-auto mt-2 h-px w-10 bg-[var(--text)]/60" />
      </div>
    </section>
  );
}
