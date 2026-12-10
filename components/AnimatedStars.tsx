"use client";

import { useEffect, useRef } from "react";
import { motion, type MotionValue, useMotionValue, useSpring, useTransform } from "motion/react";

/**
 * Céu estrelado em movimento (Hero e faixa "princípio"). Mesmo padrão do
 * "Stars Background" do Animate UI, feito aqui com o `motion` que o site já usa:
 *
 * - três camadas de estrelas (1, 2 e 3 px) sobem em loop em velocidades
 *   diferentes; quanto maior a estrela, mais perto: sobe mais rápido e
 *   acompanha mais o mouse (parallax);
 * - o céu se afasta do mouse numa mola, relativo ao centro do contêiner
 *   (sem parallax em toque);
 * - pausa fora da tela, com a aba oculta e ENQUANTO A PÁGINA ROLA (retoma
 *   160 ms depois de parar). Medido com GPU (Intel UHD): três camadas
 *   translúcidas do tamanho da tela em loop levavam o p95 de 16,8 para 33 ms
 *   durante a coreografia da lua. Parado durante o scroll, o custo some e o
 *   movimento deixa de competir com a lua (`data-stars-running`);
 * - com "menos movimento", fica parado e sem parallax.
 *
 * Desempenho: o loop é CSS (`transform` na camada própria, sem JS por quadro).
 * Cada camada tem duas cópias idênticas empilhadas (altura 200%) e anda -50%:
 * volta ao ponto de partida sem emenda. O JS só roda ao mexer o mouse.
 */

type Layer = {
  size: number;
  count: number;
  /** segundos para subir uma altura do contêiner */
  seconds: number;
  /** quanto a camada acompanha o mouse */
  factor: number;
  opacity: [number, number];
};

const LAYERS: Layer[] = [
  { size: 1, count: 70, seconds: 70, factor: 0.025, opacity: [0.25, 0.7] },
  { size: 2, count: 26, seconds: 52, factor: 0.05, opacity: [0.35, 0.8] },
  { size: 3, count: 9, seconds: 38, factor: 0.09, opacity: [0.5, 0.95] },
];

// folga em volta: o parallax desloca a camada e não pode mostrar a borda vazia
const BLEED = 90;

function stars(layerIndex: number, count: number, o: [number, number]) {
  const q = (v: number) => Math.round(v * 100) / 100;
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((Math.sin((layerIndex * 977 + i) * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    return { x: q(r(1) * 100), y: q(r(2) * 100), o: q(o[0] + r(3) * (o[1] - o[0])) };
  });
}

function Sky({ layerIndex, density }: { layerIndex: number; density: number }) {
  const l = LAYERS[layerIndex];
  const list = stars(layerIndex, Math.max(1, Math.round(l.count * density)), l.opacity);
  return (
    <svg aria-hidden="true" focusable="false" className="block w-full" style={{ height: "50%" }}>
      {list.map((s, i) => (
        <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={l.size / 2 + 0.2} fill="#fff" opacity={s.o} />
      ))}
    </svg>
  );
}

function ParallaxLayer({
  layerIndex,
  density,
  px,
  py,
}: {
  layerIndex: number;
  density: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
}) {
  const l = LAYERS[layerIndex];
  const x = useTransform(px, (v) => v * l.factor);
  const y = useTransform(py, (v) => v * l.factor);
  return (
    <motion.div className="absolute" style={{ inset: -BLEED, x, y }}>
      <div className="stars-layer absolute left-0 top-0 w-full" style={{ height: "200%", animationDuration: `${l.seconds}s` }}>
        <Sky layerIndex={layerIndex} density={density} />
        <Sky layerIndex={layerIndex} density={density} />
      </div>
    </motion.div>
  );
}

export default function AnimatedStars({
  className = "",
  style,
  density = 1,
}: {
  className?: string;
  style?: React.CSSProperties;
  /** multiplica a quantidade de estrelas de cada camada */
  density?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useSpring(useMotionValue(0), { stiffness: 50, damping: 20 });
  const py = useSpring(useMotionValue(0), { stiffness: 50, damping: 20 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let scrolling = false;
    let timer = 0;
    let frame = 0;
    let mx = 0;
    let my = 0;

    const sync = () => {
      el.dataset.starsRunning = String(visible && !document.hidden && !reduce.matches && !scrolling);
    };
    const onScroll = () => {
      if (!scrolling) {
        scrolling = true;
        sync();
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        scrolling = false;
        sync();
      }, 160);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);

    // um quadro por vez: lê o retângulo e atualiza a mola
    const apply = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      px.set(-(mx - (r.left + r.width / 2)));
      py.set(-(my - (r.top + r.height / 2)));
    };
    const onMove = (e: PointerEvent) => {
      if (!visible || reduce.matches || e.pointerType === "touch") return;
      mx = e.clientX;
      my = e.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [px, py]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-animated-stars
      data-stars-running="false"
      className={`pointer-events-none overflow-hidden ${className}`}
      style={style}
    >
      {LAYERS.map((_, i) => (
        <ParallaxLayer key={i} layerIndex={i} density={density} px={px} py={py} />
      ))}
    </div>
  );
}
