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

/** Gradiente do halo (a caixa que o recebe tem a lua no centro). */
export const GLOW_GRADIENT = (() => {
  const e = GLOW_EDGE;
  const p = (v: number) => Math.round(v * 100) / 100;
  return `radial-gradient(circle closest-side, rgba(255,255,255,0) ${p(e - 3)}%, rgba(245,245,245,0.42) ${p(e)}%, rgba(238,238,238,0.26) ${p(e + 2.5)}%, rgba(228,228,228,0.14) ${p(e + 8)}%, rgba(218,218,218,0.07) ${p(e + 16)}%, rgba(208,208,208,0.03) ${p(e + 26)}%, rgba(200,200,200,0) 100%)`;
})();
