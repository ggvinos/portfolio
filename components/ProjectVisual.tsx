import Image from "next/image";

const SIZES = "(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 560px";

function Cover({ src, alt, badge, top = false }: { src: string; alt: string; badge?: string; top?: boolean }) {
  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={SIZES}
        className={`theme-dim object-cover ${top ? "object-top" : "object-center"}`}
      />
      {badge && (
        <span className="absolute bottom-3 left-3 z-[5] rounded-md bg-[var(--bg-alpha)] px-2 py-1 text-[10px] text-muted backdrop-blur">
          {badge}
        </span>
      )}
    </>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 px-5 pb-3 pt-12 sm:px-7 sm:pb-4">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted max-sm:hidden">{title}</p>
      {children}
    </div>
  );
}

/** Capa de cada cartao: arte publica, ou uma visao tecnica explicitamente identificada. Preenche o container (position: relative). */
export default function ProjectVisual({ id, english }: { id: string; english: boolean }) {
  if (id === "qa-dashboard")
    return (
      <Cover
        top
        src="/images/portfolio/dashboard-overview.svg"
        alt={english ? "Concept dashboard with fictional delivery indicators" : "Redesign do dashboard com indicadores fictícios de entrega"}
        badge={english ? "Illustrative redesign · Fictional data" : "Redesign demonstrativo · Dados fictícios"}
      />
    );
  if (id === "second-brain")
    return (
      <Cover
        src={`/images/portfolio/second-brain-graph-${english ? "en" : "pt"}.svg`}
        alt={
          english
            ? "Illustrative graph of the knowledge vault: folders as large dots and notes linked around them"
            : "Grafo ilustrativo do vault de conhecimento: pastas como pontos grandes e notas linkadas ao redor"
        }
        badge={english ? "Illustrative graph · Real structure, fictional notes" : "Grafo ilustrativo · Estrutura real, notas fictícias"}
      />
    );
  if (id === "espaco-calmo")
    return (
      <Cover
        src="https://mir-s3-cdn-cf.behance.net/projects/max_808_webp/d16c32204101211.Y3JvcCw5MjAsNzIwLDE4MCww.png"
        alt={english ? "EspaçoCalmo UX/UI concept published on Behance" : "Conceito UX/UI do EspaçoCalmo publicado no Behance"}
        badge={english ? "Original design study · Behance" : "Estudo de design original · Behance"}
      />
    );
  if (id === "claude-skills")
    return (
      <Panel title={english ? "Skills in the repository" : "Skills no repositório"}>
        <ul className="grid list-none grid-cols-2 gap-1.5 p-0 sm:grid-cols-3">
          {["validar", "retornou", "finalizar-card", "top-cards-semana", "organizar-sessoes", "qa-copilot"].map((name, i) => (
            <li key={name} className={`${i >= 4 ? "max-sm:hidden" : ""} truncate rounded-md border border-default bg-page px-2 py-1.5 text-center font-mono text-[11px]`}>
              {name}
            </li>
          ))}
        </ul>
      </Panel>
    );
  if (id === "automation-repos")
    return (
      <Panel title={english ? "Public repositories" : "Repositórios públicos"}>
        <ul className="list-none space-y-1.5 p-0">
          {["bugbank-playwright", "acorde-e2e", "api-testing-serverest", "k6-api-performance"].map((name, i) => (
            <li key={name} className={`${i >= 3 ? "max-sm:hidden" : ""} flex items-center justify-between gap-3 rounded-md border border-default bg-page px-3 py-1.5 font-mono text-[11px]`}>
              <span className="truncate">{name}</span>
              <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--text)]" />
                CI
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    );
  return null;
}
