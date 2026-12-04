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
 * Segunda metade da viagem da lua: assume o lugar da lua do Sobre (mesmo
 * pixel, mesmo tamanho, mesmo ponto do giro), cresce até virar o fundo da
 * faixa da frase e, no fim dela, encolhe e sai pelo topo. Tudo é função do
 * scroll: rolando de volta, cada fase se desfaz.
 *
 * Fica numa camada `fixed` com z-index negativo: abaixo de qualquer texto,
 * acima do fundo da página. Seções com fundo opaco (Acorde) a cobrem.
 */

export type FinaleAnchors = {
  vw: number;
  vh: number;
  /** centro da lua do Sobre na tela, depois de assentar ao lado da bio */
  ax: number;
  ay: number;
  /** diâmetro da lua do Sobre */
  d0: number;
  /** ponto do giro (backgroundPositionX, em %) da lua do Sobre na passagem */
  spin0: number;
  /** marcos de scroll (px da página): passagem, partida, chegada, início e fim da saída */
  sh: number;
  sa: number;
  st: number;
  se: number;
  sx: number;
};

export type FinaleLook = "marca" | "escuro" | "clara";

const BOX = 520;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function finaleState(s: number, f: FinaleAnchors, look: FinaleLook = "escuro") {
  // "escuro": lua do tamanho da largura da tela, nascendo de baixo (referência
  // dele); nas outras aparências, centralizada e um pouco menor
  const dark = look === "escuro";
  const D = dark ? Math.min(1.02 * f.vw, 2 * f.vh) : Math.min(1.25 * f.vh, 0.95 * f.vw);
  const cxMid = f.vw / 2;
  const cyMid = dark ? 0.94 * f.vh : f.vh / 2;
  if (s < f.sh) return { cx: f.ax, cy: f.ay, d: f.d0, travel: 0, exit: 0, on: false };
  // acompanha a bio (que é sticky) no mesmo pixel enquanto os cards do Sobre passam
  if (s <= f.sa) return { cx: f.ax, cy: f.ay, d: f.d0, travel: 0, exit: 0, on: true };
  if (s <= f.st) {
    const t = ease((s - f.sa) / Math.max(1, f.st - f.sa));
    return {
      cx: lerp(f.ax, cxMid, t),
      cy: lerp(f.ay, cyMid, t),
      d: lerp(f.d0, D, t),
      travel: t,
      exit: 0,
      on: true,
    };
  }
  if (s <= f.se) return { cx: cxMid, cy: cyMid, d: D, travel: 1, exit: 0, on: true };
  const t = ease((s - f.se) / Math.max(1, f.sx - f.se));
  return {
    cx: cxMid,
    // escuro: a lua se põe (desce); demais: encolhe e sai pelo topo
    cy: dark ? lerp(cyMid, cyMid + 0.9 * f.vh, t) : lerp(cyMid, -0.5 * f.vh, t),
    d: dark ? D : lerp(D, D * 0.3, t),
    travel: 1,
    exit: t,
    on: s <= f.sx,
  };
}

/** Opacidade da lua no fundo da frase, por aparência. */
const HOLD_OPACITY: Record<FinaleLook, number> = { marca: 0.16, escuro: 1, clara: 0.55 };

function darkAt(s: number, f: FinaleAnchors, look: FinaleLook) {
  if (look !== "escuro") return 0;
  const st = finaleState(s, f, look);
  return st.on ? ease(st.travel / 0.6) * (1 - ease((st.exit - 0.5) / 0.5)) : 0;
}

export default function MoonFinale({
  scrollY,
  anchors,
  look,
}: {
  scrollY: MotionValue<number>;
  anchors: FinaleAnchors;
  look: FinaleLook;
}) {
  const a = useRef(anchors);
  const lk = useRef(look);
  const applyDark = (s: number) => {
    const v = darkAt(s, a.current, lk.current);
    const root = document.documentElement;
    root.style.setProperty("--lua-dark", v.toFixed(3));
    if (v > 0.5) root.setAttribute("data-lua-dark", "");
    else root.removeAttribute("data-lua-dark");
  };
  // muda de versão quando as medidas mudam, para recalcular sem precisar rolar
  const version = useMotionValue(0);
  useEffect(() => {
    a.current = anchors;
    lk.current = look;
    version.set(version.get() + 1);
    applyDark(scrollY.get());
  }, [anchors, look, scrollY, version]);

  const x = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current, lk.current).cx - BOX / 2);
  const y = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current, lk.current).cy - BOX / 2);
  const scale = useTransform([scrollY, version], ([s]: number[]) => finaleState(s, a.current, lk.current).d / BOX);
  const opacity = useTransform([scrollY, version], ([s]: number[]) => {
    const st = finaleState(s, a.current, lk.current);
    if (!st.on) return 0;
    const hold = HOLD_OPACITY[lk.current];
    const base = lerp(1, hold, st.travel);
    return base * (1 - ease((st.exit - 0.55) / 0.45));
  });
  // giro contínuo: começa onde a lua do Sobre estava e segue mais 140%
  const progress = useTransform([scrollY, version], ([s]: number[]) => {
    const f = a.current;
    return Math.min(1, Math.max(0, (s - f.sh) / Math.max(1, f.sx - f.sh)));
  });

  useEffect(
    () => () => {
      document.documentElement.style.removeProperty("--lua-dark");
      document.documentElement.removeAttribute("data-lua-dark");
    },
    [],
  );

  // Escurecimento da faixa (só na aparência "escuro"): 0 a 1, ligado ao scroll.
  useMotionValueEvent(scrollY, "change", (s) => applyDark(s));

  const filter = useTransform([scrollY, version], ([s]: number[]) => {
    const t = finaleState(s, a.current, lk.current).travel;
    if (lk.current === "clara") return `brightness(${lerp(1, 1.55, t)}) contrast(${lerp(1, 0.6, t)})`;
    if (lk.current === "escuro") return `brightness(${lerp(1, 0.46, t)}) contrast(${lerp(1, 1.2, t)})`;
    return "none";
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
          range={[`${anchors.spin0}%`, `${anchors.spin0 - 140}%`]}
        />
      </motion.div>
    </div>
  );
}
