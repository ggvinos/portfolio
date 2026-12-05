"use client";

import { motion, type MotionValue, useTransform } from "motion/react";

/**
 * A mesma lua da `Moon` (textura equirretangular deslizando dentro do disco,
 * com o mesmo sombreamento), mas feita para animar barato e em tamanho grande:
 *
 * - o giro é um `translateX` de uma faixa de textura (camada do compositor),
 *   não `background-position` (que repinta o disco inteiro a cada quadro);
 * - o escurecimento é a opacidade de um disco preto por cima, não `filter`
 *   (que também repinta);
 * - é renderizada no tamanho FINAL e só reduzida por `scale`, então a textura
 *   nunca é ampliada (nada de pixel aparente).
 *
 * `spin` usa a mesma unidade da `Moon` (backgroundPositionX em %), para a
 * passagem entre as duas não ter salto. Sombras escalam com o tamanho para
 * ficarem iguais às da `Moon` de 520px.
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
  const k = size / 520;
  // backgroundPositionX p% numa imagem 2x mais larga que o disco desloca a
  // textura em -p/100 * size; a faixa repete a cada 2 * size.
  const x = useTransform(spin, (p) => {
    const period = 2 * size;
    const o = ((((-p / 100) * size) % period) + period) % period;
    return o - period;
  });
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        boxShadow: `0 ${60 * k}px ${110 * k}px ${-35 * k}px rgba(0,0,0,0.42), 0 ${12 * k}px ${30 * k}px ${-12 * k}px rgba(0,0,0,0.22)`,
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
      {/* sombreamento: os mesmos gradientes da Moon */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 18%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0.58) 78%, rgba(0,0,0,0.88) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            // limbo + a vinheta de aro da Moon (lá é um box-shadow inset, que aqui
            // custava um quadro a cada dois durante a animação; medido)
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.18) 78%, rgba(0,0,0,0.5) 93%, rgba(0,0,0,0.78) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 76% 82%, rgba(180,196,222,0.16) 0%, rgba(180,196,222,0.05) 30%, rgba(0,0,0,0) 52%)",
          mixBlendMode: "screen",
        }}
      />
      {/* profundidade: escurece até o tom da faixa preta */}
      <motion.div className="pointer-events-none absolute inset-0 rounded-full bg-black" style={{ opacity: shade }} />
    </div>
  );
}
