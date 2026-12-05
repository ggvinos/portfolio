/**
 * Marcas técnicas do Hero em SVG: linha de coordenada com ponto à esquerda,
 * pontos de referência, cruzes e a linha vertical central. Posições em
 * porcentagem do Hero; só a partir de lg (abaixo disso a tela é de leitura).
 */
const stroke = "currentColor";

function Cross({ x, y, arm }: { x: string; y: string; arm: number }) {
  return (
    <svg x={x} y={y} overflow="visible">
      <line x1={-arm} x2={arm} y1="0" y2="0" stroke={stroke} strokeOpacity="0.32" strokeWidth="1" />
      <line x1="0" x2="0" y1={-arm} y2={arm} stroke={stroke} strokeOpacity="0.32" strokeWidth="1" />
    </svg>
  );
}

function Dot({ x, y, r = 3 }: { x: string; y: string; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="currentColor" />;
}

export default function TechMarks() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 hidden h-full w-full text-primary lg:block"
    >
      <defs>
        <linearGradient id="fade-down" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fade-up" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* eixo vertical central, em dois trechos */}
      <rect x="50%" y="7%" width="1" height="15%" fill="url(#fade-down)" />
      <rect x="50%" y="72%" width="1" height="16%" fill="url(#fade-up)" />
      {/* coordenada à esquerda */}
      <line x1="0" x2="17%" y1="36.4%" y2="36.4%" stroke={stroke} strokeOpacity="0.32" strokeWidth="1" />
      <Dot x="3.6%" y="36.4%" />
      {/* pontos de referência */}
      <Dot x="26%" y="19%" r={3.5} />
      <Dot x="13.6%" y="64.9%" r={3} />
      <Dot x="86.2%" y="39.9%" r={2.5} />
      <Dot x="82.6%" y="57.9%" r={3} />
      {/* cruzes */}
      <Cross x="96%" y="55.5%" arm={18} />
      <Cross x="91.9%" y="43%" arm={4} />
      <Cross x="91.9%" y="65%" arm={4} />
    </svg>
  );
}
