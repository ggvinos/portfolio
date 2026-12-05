"use client";
import { useEffect, useRef } from "react";

export type GuidedZone = { from: number; to: number; ms: number };

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * "Segura" o scroll nas transições da lua. Quando a roda do mouse entra numa
 * zona (para baixo ou para cima), o gesto é absorvido e a página desliza
 * sozinha até o fim da zona, num tempo fixo e com aceleração suave. Assim a
 * animação ligada ao scroll sempre roda inteira e no mesmo ritmo, por mais
 * rápido que a pessoa role. Durante o deslize, a roda é ignorada.
 *
 * Só intercepta a roda do mouse/trackpad. Teclado, barra de rolagem e links
 * de âncora continuam livres (a mola da animação suaviza esses casos), e
 * qualquer tecla, clique ou toque interrompe o deslize na hora.
 */
export function useGuidedScroll(zones: GuidedZone[], enabled: boolean) {
  const zonesRef = useRef(zones);
  useEffect(() => {
    zonesRef.current = zones;
  }, [zones]);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let busy = false;
    // depois de um deslize, o resto do mesmo gesto (inércia do trackpad, roda
    // ainda girando) não pode disparar a parada seguinte: só um gesto novo,
    // depois de uma pausa na roda, conta
    let settling = false;
    let lastWheel = 0;
    const QUIET_MS = 180;

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (busy) settling = true;
      busy = false;
    };

    const glide = (target: number, ms: number) => {
      const start = window.scrollY;
      const dist = target - start;
      if (Math.abs(dist) < 2) return;
      busy = true;
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        window.scrollTo({ top: start + dist * easeInOutCubic(t), behavior: "instant" });
        if (t < 1) frame = requestAnimationFrame(step);
        else stop();
      };
      frame = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // zoom do navegador
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      if (busy) {
        e.preventDefault();
        return;
      }
      if (settling) {
        if (gap < QUIET_MS) {
          e.preventDefault();
          return;
        }
        settling = false;
      }
      const y = window.scrollY;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      if (dy === 0) return;
      for (const z of zonesRef.current) {
        const span = Math.max(1, z.to - z.from);
        if (dy > 0 && y < z.to - 1 && y + dy > z.from) {
          e.preventDefault();
          // começa de onde está (dentro da zona, só o que falta) até o fim
          glide(z.to, Math.max(180, (z.ms * (z.to - Math.max(y, z.from))) / span));
          return;
        }
        if (dy < 0 && y > z.from + 1 && y + dy < z.to) {
          e.preventDefault();
          glide(z.from, Math.max(180, (z.ms * (Math.min(y, z.to) - z.from)) / span));
          return;
        }
      }
    };

    const interrupt = () => {
      if (busy) stop();
      settling = false;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", interrupt);
    window.addEventListener("pointerdown", interrupt);
    window.addEventListener("touchstart", interrupt, { passive: true });
    document.addEventListener("visibilitychange", interrupt);
    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", interrupt);
      window.removeEventListener("pointerdown", interrupt);
      window.removeEventListener("touchstart", interrupt);
      document.removeEventListener("visibilitychange", interrupt);
    };
  }, [enabled]);
}
