/**
 * Halo das luas no tema escuro: uma luz difusa e larga ao redor da borda, com
 * cauda longa (parece desfoque), visível contra o céu preto. Fonte única para
 * `Moon`, `MoonSphere` e as luas do Hero, que precisam ser iguais para a
 * passagem de uma lua para a outra não dar salto.
 *
 * É só um gradiente radial estático (nada de `filter: blur`, que custa caro
 * ao animar): quem anima é a opacidade da camada.
 */

/** Quanto o halo se estende além da borda, em fração do diâmetro da lua. */
export const GLOW_EXTENT = 0.34;

/** Posição da borda do disco dentro do halo, em % do raio do halo. */
export const GLOW_EDGE = 100 / (1 + 2 * GLOW_EXTENT);

/**
 * Gradiente do halo (a caixa que o recebe tem o astro no centro). Sem
 * argumento é o cinza das luas; com `tint` (R, G, B) é uma luz de uma cor só,
 * como a atmosfera azulada da Terra.
 */
export function glowGradient(tint?: [number, number, number]) {
  const e = GLOW_EDGE;
  const p = (v: number) => Math.round(v * 100) / 100;
  const grays = [245, 238, 228, 218, 208, 200];
  const alphas = [0.42, 0.26, 0.14, 0.07, 0.03, 0];
  const at = [e, e + 2.5, e + 8, e + 16, e + 26, 100];
  const color = (i: number) => (tint ? tint.join(",") : `${grays[i]},${grays[i]},${grays[i]}`);
  const stops = at.map((pos, i) => `rgba(${color(i)},${alphas[i]}) ${p(pos)}%`).join(", ");
  return `radial-gradient(circle closest-side, rgba(${tint ? tint.join(",") : "255,255,255"},0) ${p(e - 3)}%, ${stops})`;
}

/** Halo cinza das luas. */
export const GLOW_GRADIENT = glowGradient();

/** Halo azulado da atmosfera da Terra. */
export const EARTH_GLOW_GRADIENT = glowGradient([120, 170, 255]);
