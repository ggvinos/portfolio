"use client";

import { motion, type MotionValue, useTransform } from "motion/react";

/**
 * A lua grande da faixa preta (e da viagem até ela): a mesma textura da
 * `Moon` deslizando dentro do disco, com luz e sombra que deixam claro que é
 * uma esfera:
 *
 * - halo difuso fora do disco (luz espalhada pela borda, lê como volume
 *   contra o preto);
 * - borda do disco suavizada por máscara (sem recorte duro);
 * - luz forte vindo de cima à esquerda e terminador escuro no lado oposto;
 * - fio de luz na borda iluminada e limbo escurecendo para fora.
 *
 * Desempenho (medido): só `transform` e `opacity` mudam por quadro. O giro é
 * um `translateX` da faixa de textura e o escurecimento é a opacidade de um
 * disco preto. Nada de `filter`, `background-position` ou `box-shadow inset`
 * animados. É desenhada no tamanho final e só reduzida por `scale`.
 *
 * `spin` usa a unidade da `Moon` (backgroundPositionX em %), para a passagem
 * entre as duas não ter salto.
 */
export default function MoonSphere({
  size,
  spin,
  shade,
  texture = "/textures/moon-3k.webp",
}: {
  size: number;
  spin: MotionValue<number>;
  shade: MotionValue<number> | number;
  texture?: string;
}) {
  // backgroundPositionX p% numa imagem 2x mais larga que o disco desloca a
  // textura em -p/100 * size; a faixa repete a cada 2 * size.
  const x = useTransform(spin, (p) => {
    const period = 2 * size;
    const o = ((((-p / 100) * size) % period) + period) % period;
    return o - period;
  });
  const halo = 0.16 * size;
  return (
    <div aria-hidden="true" className="absolute inset-0" style={{ width: size, height: size }}>
      {/* halo: luz espalhada em volta da borda (fora do disco) */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          inset: -halo,
          background: `radial-gradient(circle closest-side, rgba(255,255,255,0) ${(100 * size) / (size + 2 * halo) - 4}%, rgba(225,225,225,0.16) ${(100 * size) / (size + 2 * halo)}%, rgba(225,225,225,0.05) ${(100 * size) / (size + 2 * halo) + 7}%, rgba(225,225,225,0) 100%)`,
        }}
      />
      {/* sombra projetada (aparece sobre o fundo claro do Sobre no começo da viagem) */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          left: "8%",
          right: "8%",
          top: "18%",
          bottom: "-10%",
          background: "radial-gradient(closest-side, rgba(0,0,0,0.28), rgba(0,0,0,0))",
          filter: `blur(${0.06 * size}px)`,
        }}
      />
      {/* disco: máscara radial com borda suave no lugar de um recorte duro */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage: "radial-gradient(circle closest-side, #000 97.6%, transparent 100%)",
          maskImage: "radial-gradient(circle closest-side, #000 97.6%, transparent 100%)",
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
            filter: "contrast(1.12) brightness(0.96)",
            willChange: "transform",
          }}
        />
        {/* luz principal (cima/esquerda) e terminador no lado oposto */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.07) 16%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.3) 52%, rgba(0,0,0,0.72) 72%, rgba(0,0,0,0.94) 92%)",
          }}
        />
        {/* limbo: a borda escurece porque ali a superfície está de perfil */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.18) 78%, rgba(0,0,0,0.5) 93%, rgba(0,0,0,0.78) 100%)",
          }}
        />
        {/* fio de luz na borda iluminada */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 60% 62%, rgba(255,255,255,0) 63%, rgba(255,255,255,0.16) 69%, rgba(255,255,255,0) 72%)",
          }}
        />
        {/* profundidade: escurece até o tom da faixa preta */}
        <motion.div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: shade }} />
      </div>
    </div>
  );
}
