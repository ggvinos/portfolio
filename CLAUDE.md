# Portfolio

Leia `README.md` para stack, comandos, arquitetura e validação. Este arquivo complementa a documentação para mudanças no repositório.

- Next.js 16 / React 19 / Tailwind 4 / TypeScript strict. Node 22.
- Execute `npm run lint`, `npm run build`, `npm run typecheck` e `npm run test:e2e` antes de concluir alterações de navegação ou layout.
- Dados PT/EN em `lib/translations.ts`; traduções devem preservar fatos e emissores de certificados.
- Tema único claro em preto e branco. Use as variáveis CSS de `app/globals.css` e `accent` em `tailwind.config.ts`.
- Não esconder conteúdo inicial atrás de animações ou observadores.
- O menu fechado não pode participar do foco ou da árvore de acessibilidade. Respeite teclado, Escape e movimento reduzido.
- Projetos internos não têm screenshots nem código público: os cards mostram uma visão técnica identificada e um resumo interno.
- Não inventar métricas, telas ou evidências. O EspaçoCalmo é um estudo de UX/UI em evolução; o produto publicado é o Acorde.
- Preservar os mesmos destaques e links nos cards desktop e mobile.
- Imagens locais em `public/acorde` e `public/textures`; arte do EspaçoCalmo vem do CDN público do Behance, com caminho permitido explicitamente em `next.config.mjs`.

- A lua deve preservar exatamente a coreografia do commit `132a143`: textura com backgroundPositionX 0% → -140% via useSpring (60/20/0.6), progresso do container Hero + Sobre inteiro, trajetória linear, escala no Sobre 0.56 (antes 0.28, mudada a pedido dele para a lua ocupar a coluna da bio), entrada 2.2s + 1.1s e saída natural por sticky. Não substituir o giro por uma translação curta nem vincular o giro ao progresso de chegada ao Sobre. Otimizações devem atuar nas medições e na execução, sem mudar o movimento.
- Meteoros em `HeroAtmosphere` usam translação antes de rotação para alinhar deslocamento e rastro. Pausar animações fora da abertura e em abas ocultas.
- Depois do Sobre a lua continua em `MoonFinale` (camada fixed, z-index negativo): assume o mesmo pixel, tamanho e ponto do giro da lua do Sobre, fica parada ao lado da bio e, quando a faixa `#principio` sobe, o Sobre se apaga (`--lua-travel`) e a lua cresce até a posição final. Na chegada quem assume é a lua ESTÁTICA da faixa (`[data-moon-slot]`, mesmo tamanho, centro, giro `FINAL_SPIN` e luz da faixa via `look` da `MoonSphere`), que sai rolando junto com a faixa. A lua grande é `MoonSphere`: giro por `translateX` e escurecimento por opacidade (só compositor), renderizada no tamanho final e reduzida por `scale`; não voltar a animar `filter`, `background-position` ou `box-shadow inset` nela (medido: derrubava para 20 a 30 fps). Texturas `moon-2k`/`moon-3k` vêm do NASA SVS CGI Moon Kit (créditos em `public/space/CREDITS.txt`). A faixa é sempre preta, sem transição de cor. Só em lg+ e sem "menos movimento"; abaixo disso só a lua estática. Não mexer nas faixas do Hero + Sobre para ajustar essa parte.
- Scroll com três paradas fixas (`hooks/useGuidedScroll.ts`): Hero (topo), Sobre (seção centralizada, depois da lua assentar) e a faixa `#principio`. Com a roda do mouse, o gesto entre duas paradas é absorvido e a página desliza até a próxima (0,8 s e 0,9 s), nos dois sentidos; da faixa, um gesto leva à seção seguinte (0,7 s) e voltando dela a faixa para inteira. A faixa tem a altura da tela, sem trecho fixo "morto". Teclado, barra de rolagem e âncoras ficam livres; tecla, clique ou toque interrompem. Só em lg+ e sem "menos movimento".
