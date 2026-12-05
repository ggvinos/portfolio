"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useParallax } from "@/hooks/useScrollFx";
import OrbitRings from "@/components/OrbitRings";
import TechMarks from "@/components/TechMarks";

/**
 * Decoração do Hero: a lua do canto superior direito (foto real da NASA,
 * asset independente), órbitas e marcas técnicas em SVG, meteoros e
 * sparkles. A lua inferior esquerda ligada ao scroll vive em
 * HeroAboutJourney; abaixo de lg ela é substituída por uma versão estática
 * aqui. Tudo em cinza puro.
 */

function Meteor({
  x,
  y,
  length,
  angle,
  delay,
  duration = 5,
}: {
  x: string;
  y: string;
  length: number;
  angle: number;
  delay: number;
  duration?: number;
}) {
  // percorre a propria direcao (cos/sin do angulo), nao uma diagonal fixa —
  // senao o rasto nao bate com a inclinacao do risco
  const rad = (angle * Math.PI) / 180;
  const dist = 260;
  const dx = Math.round(Math.cos(rad) * dist);
  const dy = Math.round(Math.sin(rad) * dist);

  return (
    <div
      aria-hidden="true"
      className="absolute meteor celestial-motion"
      style={
        {
          left: x,
          top: y,
          width: length,
          height: 1,
          background:
            "linear-gradient(90deg, transparent, rgba(var(--fg-rgb),0.55) 65%, rgba(var(--fg-rgb),0.9))",
          transformOrigin: "left center",
          // a rotacao precisa estar DENTRO do keyframe: animar so
          // `translate` no keyframe sobrescreve qualquer transform estatico
          // aplicado por fora, e o risco ficava sempre deitado (0deg)
          // durante toda a animacao — por isso parecia cair de lado.
          "--meteor-rot": `${angle}deg`,
          "--meteor-dx": `${dx}px`,
          "--meteor-dy": `${dy}px`,
          animation: `meteor-fall ${duration}s ease-in ${delay}s infinite both`,
        } as React.CSSProperties
      }
    />
  );
}

function Sparkle({
  x,
  y,
  size = 14,
  delay = 0,
}: {
  x: string;
  y: string;
  size?: number;
  delay?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="absolute celestial-motion text-primary"
      style={{
        left: x,
        top: y,
        animation: `sparkle-twinkle 3.4s ease-in-out ${delay}s infinite`,
      }}
    >
      <path
        d="M12 0 L13.6 10.4 L24 12 L13.6 13.6 L12 24 L10.4 13.6 L0 12 L10.4 10.4 Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Halo claro fora da borda da lua (tema escuro; --halo é 0 no claro). */
function MoonHalo() {
  const edge = 100 / 1.28; // borda do disco, em % do raio do halo (inset de 14%)
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full"
      style={{
        inset: "-14%",
        opacity: "var(--halo)",
        background: `radial-gradient(circle closest-side, rgba(255,255,255,0) ${edge - 3}%, rgba(240,240,240,0.34) ${edge}%, rgba(225,225,225,0.12) ${edge + 1.6}%, rgba(200,200,200,0.025) ${edge + 6}%, rgba(200,200,200,0) 100%)`,
      }}
    />
  );
}

/** Lua superior direita: parcialmente fora da tela, deriva devagar com o scroll. */
function MoonTopRight() {
  const drift = useParallax<HTMLDivElement>(0.04);
  return (
    <div
      ref={drift}
      aria-hidden="true"
      className="absolute hidden md:block will-change-transform"
      style={{
        top: "-8%",
        right: "-10%",
        width: "clamp(250px, 27vw, 470px)",
        aspectRatio: "1",
      }}
    >
      <OrbitRings variant="right" />
      <MoonHalo />
      <Image
        src="/space/moon-right.webp"
        alt=""
        fill
        sizes="(min-width: 768px) 27vw, 1px"
        className="select-none object-contain [filter:brightness(var(--moon-bright))]"
        priority
      />
    </div>
  );
}

/** Lua inferior esquerda para telas sem a versão do scroll (abaixo de lg). */
function MoonBottomLeft() {
  return (
    <div
      aria-hidden="true"
      className="absolute lg:hidden"
      style={
        {
          "--s": "clamp(210px, 58vw, 400px)",
          // só ~38% da lua fica visível, para nunca encostar no marquee
          bottom: "calc(var(--s) * -0.64)",
          left: "calc(var(--s) * -0.5)",
          width: "var(--s)",
          aspectRatio: "1",
        } as React.CSSProperties
      }
    >
      <OrbitRings variant="left" />
      <MoonHalo />
      <Image
        src="/space/moon-left.webp"
        alt=""
        fill
        sizes="(max-width: 1023px) 64vw, 1px"
        className="select-none object-contain [filter:brightness(var(--moon-bright))]"
      />
    </div>
  );
}

export default function HeroAtmosphere() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let visible = false;
    const sync = () => {
      element.dataset.motionRunning = String(visible && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <div
      ref={ref}
      data-motion-running="false"
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden"
    >
      <MoonTopRight />
      <MoonBottomLeft />
      <TechMarks />

      {/* meteoros: quase verticais (60-72deg da horizontal), caem, nao "voam de lado" */}
      <Meteor x="28%" y="12%" length={80} angle={68} delay={0} duration={6} />
      <Meteor x="78%" y="8%" length={110} angle={72} delay={2.4} duration={7} />
      <Meteor
        x="10%"
        y="50%"
        length={60}
        angle={64}
        delay={4.5}
        duration={5.5}
      />

      {/* sparkles: pontinhos de 4 pontas, brilho pulsante */}
      <Sparkle x="30%" y="20%" size={16} delay={0} />
      <Sparkle x="85%" y="52%" size={12} delay={1.2} />
      <Sparkle x="15%" y="68%" size={10} delay={2.1} />
      <Sparkle x="60%" y="10%" size={11} delay={0.6} />
    </div>
  );
}
