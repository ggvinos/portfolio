"use client";

import Image from "next/image";
import { motion, type MotionValue, useSpring, useTransform } from "motion/react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";

/**
 * Lua inferior esquerda: foto real (NASA/LRO), asset independente, sem
 * gradiente, sombra ou blur desenhados em CSS. O progresso do scroll
 * (o mesmo que movia a textura antes) agora gira a foto no plano (0 a 170
 * graus), com a mesma mola: o terminador atravessa o disco enquanto a lua
 * encolhe e se acomoda no Sobre.
 */
export default function MoonPhoto({
  size,
  progress,
}: {
  size: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotionPreference();
  const raw = useTransform(progress, [0, 1], reduced ? [0, 0] : [0, 170]);
  const rotate = useSpring(raw, { stiffness: 60, damping: 20, mass: 0.6 });
  return (
    <motion.div
      data-moon-surface
      aria-hidden="true"
      className="absolute inset-0"
      style={{ width: size, height: size, rotate }}
    >
      <Image
        src="/space/moon-left.webp"
        alt=""
        fill
        sizes={`${size}px`}
        className="select-none object-contain"
        priority
      />
    </motion.div>
  );
}
