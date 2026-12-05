"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import MoonSphere from "@/components/MoonSphere";

/**
 * Segunda metade da viagem da lua (só em lg+, sem "menos movimento"):
 *
 * 1. assume o lugar da lua do Sobre no fim da transição (mesmo pixel,
 *    tamanho e ponto do giro) e fica parada ao lado da bio;
 * 2. quando a faixa `#principio` (sempre preta) começa a subir, o conteúdo
 *    do Sobre se apaga e a lua faz um arco até o centro da faixa, crescendo
 *    e escurecendo, girando até um ponto fixo;
 * 3. na chegada ela some daqui e a lua ESTÁTICA da própria faixa
 *    (`[data-moon-slot]`, mesmo tamanho, posição e giro) assume. Dali em
 *    diante a lua não se mexe: fica com a faixa e sai junto com ela.
 *
 * Camada `fixed` com z-index negativo: abaixo de todo texto e acima do
 * fundo preto da faixa (que fica em -z-[2]). Tudo é função do scroll
 * SUAVIZADO (mola), para a roda do mouse, que pula de 100 em 100 px, não
 * virar degraus; rolando de volta cada fase se desfaz.
 */

export type FinaleAnchors = {
  /** largura útil (sem barra de rolagem) e altura da tela */
  vw: number;
  vh: number;
  /** centro e diâmetro da lua do Sobre depois de assentar */
  ax: number;
  ay: number;
  /** quanto a bio (sticky) ainda sobe até colar; a lua sobe junto */
  stick: number;
  d0: number;
  /** ponto do giro (backgroundPositionX, %) da lua do Sobre na passagem */
  spin0: number;
  /** passagem, partida e chegada (px de scroll da página) */
  sh: number;
  sa: number;
  st: number;
};

/** Giro final (em % de backgroundPositionX), o mesmo da lua estática da faixa. */
// -350% deixa o lado visível (mares escuros, como na referência) de frente
export const FINAL_SPIN = -350;
/** Tamanho e centro finais, os mesmos que a faixa usa em CSS (min(62%, 99vh), top 52%). */
export const finalMoon = (vw: number, vh: number) => ({
  d: Math.min(0.62 * vw, 0.99 * vh),
  cx: vw / 2,
  cy: 0.52 * vh,
});

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** easeInOutCubic: começa e termina mais macio que o smoothstep */
const easeIO = (t: number) =>
  t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * `s` é o scroll suavizado (mola) e move só a viagem. `raw` é o scroll real e
 * move a subida junto com a bio: essa parte tem de andar exatamente com a
 * página, senão, num deslize rápido, a mola atrasa e a lua aparece mais
 * embaixo da lua do Sobre e depois "pula" para o lugar certo.
 */
export function finaleState(s: number, f: FinaleAnchors, raw: number = s) {
  const end = finalMoon(f.vw, f.vh);
  if (s >= f.st) return { cx: end.cx, cy: end.cy, d: end.d, travel: 1, on: false };
  // antes da partida (inclusive antes da passagem) a lua fica exatamente onde a
  // lua do Sobre assentou: qualquer atraso da mola não a tira do lugar
  // acompanha a bio: sobe junto até ela colar no topo, depois fica parada
  const ay = f.ay - Math.min(Math.max(raw - f.sh, 0), f.stick);
  if (s <= f.sa) return { cx: f.ax, cy: ay, d: f.d0, travel: 0, on: s >= f.sh };
  const t = easeIO((s - f.sa) / Math.max(1, f.st - f.sa));
  return {
    cx: lerp(f.ax, end.cx, t),
    // arco suave: sobe um pouco no meio do caminho em vez de ir em linha reta
    cy: lerp(ay, end.cy, t) - Math.sin(Math.PI * t) * 0.08 * f.vh,
    d: lerp(f.d0, end.d, t),
    travel: t,
    on: true,
  };
}

let lastSlot = "";
function publish(s: number, f: FinaleAnchors) {
  // o conteúdo do Sobre se apaga na primeira metade da viagem (opacidade numa
  // camada própria, sem recalcular estilo da página inteira)
  const travel = s <= f.sa ? 0 : s >= f.st ? 1 : ease((s - f.sa) / Math.max(1, f.st - f.sa));
  const about = document.querySelector<HTMLElement>("#about > div");
  if (about) about.style.opacity = String(Math.max(0, 1 - 2 * travel));
  // a lua estática da faixa só aparece na chegada
  const slot = s >= f.st ? "1" : "0";
  if (slot !== lastSlot) {
    const el = document.querySelector<HTMLElement>("[data-moon-slot]");
    if (el) {
      el.style.opacity = slot;
      lastSlot = slot;
    }
  }
}

function reset() {
  const about = document.querySelector<HTMLElement>("#about > div");
  if (about) about.style.opacity = "";
  const el = document.querySelector<HTMLElement>("[data-moon-slot]");
  if (el) el.style.opacity = "";
  lastSlot = "";
}

export default function MoonFinale({
  scrollY,
  rawY,
  anchors,
}: {
  /** scroll suavizado (mola): move a lua na viagem */
  scrollY: MotionValue<number>;
  /** scroll real: decide a passagem, no mesmo quadro em que a lua do Sobre some */
  rawY: MotionValue<number>;
  anchors: FinaleAnchors;
}) {
  const a = useRef(anchors);
  const version = useMotionValue(0);

  useEffect(() => {
    a.current = anchors;
    version.set(version.get() + 1);
    publish(scrollY.get(), anchors);
  }, [anchors, scrollY, version]);

  useEffect(() => reset, []);

  // decodifica a textura grande antes de ela entrar em cena (a primeira
  // decodificação travava ~280ms no meio da transição; medido)
  useEffect(() => {
    const img = new Image();
    img.src = "/textures/moon-3k.webp";
    img.decode().catch(() => {});
  }, []);

  useMotionValueEvent(scrollY, "change", (s) => publish(s, a.current));

  const D = finalMoon(anchors.vw, anchors.vh).d;
  const x = useTransform([scrollY, rawY, version], ([s, r]: number[]) => finaleState(s, a.current, r).cx - D / 2);
  const y = useTransform([scrollY, rawY, version], ([s, r]: number[]) => finaleState(s, a.current, r).cy - D / 2);
  const scale = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current).d / D);
  // aparece no mesmo quadro em que a lua do Sobre some (scroll real) e só sai
  // quando a viagem suavizada chega e a lua da faixa assume
  const opacity = useTransform([rawY, scrollY, version], ([r, s]: number[]) =>
    r >= a.current.sh && s < a.current.st ? 1 : 0,
  );
  // a luz passa do "dia" (igual à lua do Sobre) para a da faixa preta
  const look = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current).travel);
  // giro contínuo da passagem até a chegada, terminando no giro fixo da faixa
  const spin = useTransform([scrollY, version], ([s]: number[]) => {
    const f = a.current;
    const t = Math.min(1, Math.max(0, (s - f.sh) / Math.max(1, f.st - f.sh)));
    return f.spin0 + (FINAL_SPIN - f.spin0) * t;
  });

  return (
    <div
      aria-hidden="true"
      data-moon-finale
      className="pointer-events-none fixed inset-0 -z-[1] hidden overflow-hidden lg:block"
    >
      <motion.div
        className="absolute left-0 top-0"
        style={{ width: D, height: D, x, y, scale, opacity, transformOrigin: "50% 50%", willChange: "transform, opacity" }}
      >
        <MoonSphere size={D} spin={spin} look={look} />
      </motion.div>
    </div>
  );
}
