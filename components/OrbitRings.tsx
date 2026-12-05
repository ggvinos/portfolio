/**
 * Órbitas em SVG, não em CSS: círculos concêntricos com traço de 1px que
 * não escala (vector-effect) e pontos pretos em posições fixas. O SVG
 * cobre a caixa da lua e transborda para fora dela (overflow visible),
 * então acompanha qualquer tamanho responsivo da lua.
 */
const VARIANTS = {
  left: {
    rings: [
      { r: 63, o: 0.14 },
      { r: 86, o: 0.09 },
    ],
    dots: [
      { r: 63, a: -52 },
      { r: 86, a: -20 },
    ],
  },
  right: {
    rings: [
      { r: 62, o: 0.14 },
      { r: 84, o: 0.09 },
      { r: 110, o: 0.06 },
    ],
    dots: [
      { r: 62, a: 150 },
      { r: 84, a: 118 },
    ],
  },
} as const;

export default function OrbitRings({
  variant,
  className = "",
}: {
  variant: keyof typeof VARIANTS;
  className?: string;
}) {
  const { rings, dots } = VARIANTS[variant];
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 100"
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible text-primary ${className}`}
    >
      {rings.map(({ r, o }) => (
        <circle
          key={r}
          cx="50"
          cy="50"
          r={r / 2}
          fill="none"
          stroke="currentColor"
          strokeOpacity={o}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {dots.map(({ r, a }) => {
        const rad = (a * Math.PI) / 180;
        return (
          <circle
            key={`${r}-${a}`}
            cx={50 + (r / 2) * Math.cos(rad)}
            cy={50 + (r / 2) * Math.sin(rad)}
            r="0.7"
            fill="currentColor"
          />
        );
      })}
    </svg>
  );
}
