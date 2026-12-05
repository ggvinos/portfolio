/**
 * Céu estrelado fixo atrás da página inteira. Só aparece no tema escuro
 * (a opacidade vem de --stars). É uma camada fixa e estática: não repinta
 * ao rolar, então a página corre "sobre" as estrelas sem custo.
 *
 * Posições determinísticas e arredondadas, para renderizar igual no
 * servidor e no cliente. Fica em -z-[3]: abaixo do fundo da faixa
 * "princípio" (-z-[2]), que tem as próprias estrelas, e da lua (-z-[1]).
 */
const STARS = Array.from({ length: 340 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 91.3458 + n * 47.853) * 24634.6345) % 1 + 1) % 1;
  const q = (v: number) => Math.round(v * 100) / 100;
  const big = r(3) < 0.07;
  return {
    x: q(r(1) * 100),
    y: q(r(2) * 100),
    s: big ? 1.25 : q(0.45 + r(5) * 0.45),
    o: q(big ? 0.8 : 0.18 + r(4) * 0.5),
  };
});

export default function Starfield() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="starfield pointer-events-none fixed inset-0 -z-[3] h-full w-full"
    >
      {STARS.map((s, i) => (
        <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.s} fill="#fff" opacity={s.o} />
      ))}
    </svg>
  );
}
