"use client";

import Image from "next/image";
import { motion, type MotionValue, useSpring, useTransform } from "motion/react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";

/**
 * Lua inferior esquerda: foto real (NASA/LRO), asset independente, sem
 * gradiente, sombra ou blur desenhados em CSS. O progresso do scroll
 * (o mesmo que movia a textura antes) agora inclina a foto de leve, com a
 * mesma mola, então a lua continua reagindo à rolagem.
 */
export default function MoonPhoto({
  size,
  progress,
}: {
  size: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotionPreference();
  const raw = useTransform(progress, [0, 1], reduced ? [0, 0] : [-4, 16]);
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
