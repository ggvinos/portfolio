"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import Moon from "@/components/Moon";

/**
 * Segunda metade da viagem da lua (só em lg+, sem "menos movimento"):
 *
 * 1. assume o lugar da lua do Sobre no fim da transição (mesmo pixel,
 *    tamanho e ponto do giro) e fica parada ao lado da bio;
 * 2. quando a faixa `#principio` (sempre preta) começa a subir, o conteúdo
 *    do Sobre se apaga (`--lua-travel`) e a lua cresce, escurece e vai para
 *    a posição final, nascendo de baixo, girando até um ponto fixo;
 * 3. na chegada ela some daqui e a lua ESTÁTICA da própria faixa
 *    (`[data-moon-slot]`, mesmo tamanho, posição e giro) assume. Dali em
 *    diante a lua não se mexe: fica com a faixa e sai junto com ela.
 *
 * Camada `fixed` com z-index negativo: abaixo de todo texto e acima do
 * fundo preto da faixa (que fica em -z-[2]). Tudo é função do scroll, então
 * rolando de volta cada fase se desfaz.
 */

export type FinaleAnchors = {
  /** largura útil (sem barra de rolagem) e altura da tela */
  vw: number;
  vh: number;
  /** centro e diâmetro da lua do Sobre depois de assentar */
  ax: number;
  ay: number;
  d0: number;
  /** ponto do giro (backgroundPositionX, %) da lua do Sobre na passagem */
  spin0: number;
  /** passagem, partida e chegada (px de scroll da página) */
  sh: number;
  sa: number;
  st: number;
};

/** Giro final, o mesmo da lua estática da faixa. */
export const FINAL_SPIN = "-300%";
/** Brilho/contraste da lua na faixa preta (o mesmo filtro da lua estática). */
const FINAL_B = 0.42;
const FINAL_C = 1.35;
export const FINAL_FILTER = `brightness(${FINAL_B}) contrast(${FINAL_C})`;
/** Tamanho e centro finais, os mesmos que a faixa usa em CSS. */
export const finalMoon = (vw: number, vh: number) => ({
  d: Math.min(1.02 * vw, 2 * vh),
  cx: vw / 2,
  cy: 0.94 * vh,
});

const BOX = 520;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function finaleState(s: number, f: FinaleAnchors) {
  const end = finalMoon(f.vw, f.vh);
  if (s < f.sh || s >= f.st) {
    return { cx: end.cx, cy: end.cy, d: end.d, travel: s >= f.st ? 1 : 0, on: false };
  }
  if (s <= f.sa) return { cx: f.ax, cy: f.ay, d: f.d0, travel: 0, on: true };
  const t = ease((s - f.sa) / Math.max(1, f.st - f.sa));
  return {
    cx: lerp(f.ax, end.cx, t),
    cy: lerp(f.ay, end.cy, t),
    d: lerp(f.d0, end.d, t),
    travel: t,
    on: true,
  };
}

function publish(s: number, f: FinaleAnchors) {
  const root = document.documentElement;
  // o conteúdo do Sobre se apaga enquanto a lua viaja
  const travel = s <= f.sa ? 0 : s >= f.st ? 1 : ease((s - f.sa) / Math.max(1, f.st - f.sa));
  root.style.setProperty("--lua-travel", travel.toFixed(3));
  // a lua estática da faixa só aparece na chegada
  root.style.setProperty("--lua-slot", s >= f.st ? "1" : "0");
}

export default function MoonFinale({
  scrollY,
  anchors,
}: {
  scrollY: MotionValue<number>;
  anchors: FinaleAnchors;
}) {
  const a = useRef(anchors);
  const version = useMotionValue(0);

  useEffect(() => {
    a.current = anchors;
    version.set(version.get() + 1);
    publish(scrollY.get(), anchors);
  }, [anchors, scrollY, version]);

  useEffect(
    () => () => {
      const root = document.documentElement;
      root.style.removeProperty("--lua-travel");
      root.style.removeProperty("--lua-slot");
    },
    [],
  );

  useMotionValueEvent(scrollY, "change", (s) => publish(s, a.current));

  const x = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current).cx - BOX / 2);
  const y = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current).cy - BOX / 2);
  const scale = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current).d / BOX);
  const opacity = useTransform([scrollY, version], ([s]: number[]) => (finaleState(s, a.current).on ? 1 : 0));
  // profundidade: ao se aproximar, a lua escurece e ganha contraste até o tom da faixa preta
  const filter = useTransform([scrollY, version], ([s]: number[]) => {
    const t = finaleState(s, a.current).travel;
    return `brightness(${lerp(1, FINAL_B, t)}) contrast(${lerp(1, FINAL_C, t)})`;
  });
  // giro contínuo da passagem até a chegada, terminando no giro fixo da faixa
  const progress = useTransform([scrollY, version], ([s]: number[]) => {
    const f = a.current;
    return Math.min(1, Math.max(0, (s - f.sh) / Math.max(1, f.st - f.sh)));
  });

  return (
    <div
      aria-hidden="true"
      data-moon-finale
      className="pointer-events-none fixed inset-0 -z-[1] hidden overflow-hidden lg:block"
    >
      <motion.div
        className="absolute left-0 top-0"
        style={{ width: BOX, height: BOX, x, y, scale, opacity, filter, transformOrigin: "50% 50%" }}
      >
        <Moon
          key={Math.round(anchors.spin0)}
          size={BOX}
          progress={progress}
          range={[`${anchors.spin0}%`, FINAL_SPIN]}
        />
      </motion.div>
    </div>
  );
}
