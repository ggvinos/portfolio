"use client";

import { motion, type MotionValue, useTransform } from "motion/react";
import { useTheme } from "@/hooks/useTheme";

/**
 * A lua grande da faixa preta (e da viagem até ela). A textura é a mesma da
 * `Moon`, deslizando dentro do disco. Por cima, dois conjuntos de luz que se
 * cruzam pela opacidade (`look`, de 0 a 1):
 *
 * - 0, "dia": o mesmo sombreamento da `Moon` (luz de cima à esquerda), para a
 *   passagem vinda do Sobre não ter salto;
 * - 1, "faixa preta" (referência dele): disco escuro no centro, borda acesa
 *   (luz rasante contornando a esfera), brilho vindo de cima à direita e halo
 *   claro fora da borda contra o céu preto.
 *
 * Desempenho (medido): só `transform` e `opacity` mudam por quadro, cada
 * conjunto de luz em camada própria. O giro é `translateX` da faixa de
 * textura; nada de `filter`, `background-position` ou `box-shadow inset`
 * animados. Desenhada no tamanho final e só reduzida por `scale`.
 *
 * `spin` usa a unidade da `Moon` (backgroundPositionX em %).
 */
export default function MoonSphere({
  size,
  spin,
  look,
  texture = "/textures/moon-3k.webp",
}: {
  size: number;
  spin: MotionValue<number>;
  look: MotionValue<number>;
  texture?: string;
}) {
  // backgroundPositionX p% numa imagem 2x mais larga que o disco desloca a
  // textura em -p/100 * size; a faixa repete a cada 2 * size.
  const x = useTransform(spin, (p) => {
    const period = 2 * size;
    const o = ((((-p / 100) * size) % period) + period) % period;
    return o - period;
  });
  const day = useTransform(look, (v) => 1 - v);
  // halo e borda acesa: no tema escuro a lua já os tem em 0.9 desde o começo (igual ao --moon-base do CSS)
  // (igual à Moon do Sobre, sem salto na passagem) e chegam a 1 na faixa preta
  const { theme } = useTheme();
  const base = theme === "dark" ? 0.9 : 0;
  const lit = useTransform(look, (v) => base + (1 - base) * v);
  const halo = 0.14 * size;
  const edge = (100 * size) / (size + 2 * halo); // borda do disco, em % do raio do halo
  return (
    <div aria-hidden="true" className="absolute inset-0" style={{ width: size, height: size }}>
      {/* halo: luz espalhada fora da borda, visível contra o céu preto */}
      <motion.div
        className="pointer-events-none absolute rounded-full"
        style={{
          inset: -halo,
          opacity: lit,
          willChange: "opacity",
          background: `radial-gradient(circle closest-side, rgba(255,255,255,0) ${edge - 3}%, rgba(240,240,240,0.34) ${edge}%, rgba(225,225,225,0.12) ${edge + 1.6}%, rgba(200,200,200,0.025) ${edge + 6}%, rgba(200,200,200,0) 100%)`,
        }}
      />
      {/* disco: máscara radial com borda suave */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage: "radial-gradient(circle closest-side, #000 98.8%, transparent 100%)",
          maskImage: "radial-gradient(circle closest-side, #000 98.8%, transparent 100%)",
          isolation: "isolate",
        }}
      >
        <motion.div
          className="absolute left-0 top-0 h-full"
          style={{
            // 3 diâmetros cobrem qualquer deslocamento de 0 a -2 diâmetros (período)
            width: 3 * size,
            x,
            backgroundImage: `url(${texture})`,
            backgroundRepeat: "repeat-x",
            backgroundSize: "auto 100%",
            filter: "contrast(1.12) brightness(calc(0.96 * var(--moon-bright)))",
            willChange: "transform",
          }}
        />

        {/* luz "dia": a mesma da Moon */}
        <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: day, willChange: "opacity" }}>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 18%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0.58) 78%, rgba(0,0,0,0.88) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.16) 80%, rgba(0,0,0,0.42) 94%, rgba(0,0,0,0.62) 100%)",
            }}
          />
        </motion.div>

        {/* luz "faixa preta": centro escuro, borda acesa, brilho de cima à direita */}
        <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: look, willChange: "opacity" }}>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 46% 56%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.84) 34%, rgba(0,0,0,0.66) 62%, rgba(0,0,0,0.36) 84%, rgba(0,0,0,0.16) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 80% 12%, rgba(255,255,255,0.17) 0%, rgba(255,255,255,0.05) 26%, rgba(255,255,255,0) 46%)",
            }}
          />
        </motion.div>

        {/* borda acesa (luz rasante contornando a esfera) */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: lit,
            willChange: "opacity",
            background:
              "radial-gradient(circle closest-side, rgba(255,255,255,0) 88%, rgba(255,255,255,0.06) 95%, rgba(255,255,255,0.16) 99.2%, rgba(255,255,255,0.08) 100%)",
          }}
        />
      </div>
    </div>
  );
}
