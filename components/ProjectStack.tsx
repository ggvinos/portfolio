"use client";
import Link from "next/link";
import { useLanguage } from "@/lib/context";
import ProjectVisual from "./ProjectVisual";

type ProjectData = {
  id: string;
  title: string;
  description: string;
  metrics: readonly string[] | null;
  tags: readonly string[];
  label: string | null;
  link: string | null;
};

const MAX_TAGS = 4;

function actionLabel(project: ProjectData, pt: boolean) {
  if (project.link?.startsWith("/")) {
    if (project.id === "claude-skills") return pt ? "Ver as skills" : "See the skills";
    if (project.id === "second-brain") return pt ? "Ver a estrutura" : "See the structure";
    return pt ? "Ver resumo técnico" : "Read technical summary";
  }
  if (project.link?.includes("github.com")) return pt ? "Ver código no GitHub" : "View code on GitHub";
  return pt ? "Ver artes no Behance" : "View designs on Behance";
}

/** Grade de projetos: bento em telas largas (2 destaques + 3), 2 colunas em tablets, 1 no celular. */
export default function ProjectStack({ projects }: { projects: ProjectData[] }) {
  const { lang } = useLanguage();
  const pt = lang === "pt";
  const last = projects.length - 1;

  return (
    <>
    <ul className="-mx-6 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-6 px-6 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6 lg:gap-5 [&::-webkit-scrollbar]:hidden">
      {projects.map((project, i) => {
        const span =
          i < 2
            ? "lg:col-span-3"
            : "lg:col-span-2";
        const orphan = projects.length % 2 === 1 && i === last ? "sm:col-span-2" : "";
        const hidden = project.tags.length - MAX_TAGS;
        const href = project.link ?? "#";
        const external = !href.startsWith("/");
        const cta = (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <span className="underline decoration-[var(--border)] underline-offset-4 transition-colors group-hover:decoration-[var(--text)]">
              {actionLabel(project, pt)}
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-px motion-reduce:transition-none"
            >
              {external ? "↗" : "→"}
            </span>
          </span>
        );
        const linkClass =
          "inline-block min-h-11 py-3 after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none";

        return (
          <li key={project.id} className={`w-[84%] shrink-0 snap-start sm:w-auto sm:shrink ${span} ${orphan}`}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-default bg-page transition duration-300 hover:-translate-y-0.5 hover:border-[var(--text)] hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] focus-within:ring-2 focus-within:ring-[var(--text)] focus-within:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <div className={`relative aspect-[16/10] overflow-hidden border-b border-default bg-surface sm:aspect-[16/10] ${i < 2 ? "lg:aspect-[2.2/1]" : ""}`}>
                <ProjectVisual id={project.id} english={!pt} />
                {project.label && (
                  <span className="absolute left-3 top-3 z-[5] rounded-full border border-default bg-page/90 px-2.5 py-1 font-mono text-[10px] tracking-wider text-muted backdrop-blur">
                    {project.label}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-xl font-semibold tracking-tight">{project.title}</h3>
                <p className={`mt-3 text-sm leading-relaxed text-muted ${i < 2 ? "line-clamp-5 lg:line-clamp-none" : "line-clamp-4"}`}>
                  {project.description}
                </p>

                {project.metrics && (
                  <ul
                    aria-label={pt ? "Destaques" : "Highlights"}
                    className="mt-4 flex list-none flex-wrap gap-1.5 p-0"
                  >
                    {project.metrics.map((metric) => (
                      <li key={metric} className="rounded-md bg-surface px-2 py-1 text-[11px] font-medium">
                        {metric}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tags.slice(0, MAX_TAGS).map((tag) => (
                    <span key={tag} className="rounded-md border border-default px-2 py-0.5 font-mono text-[10px] text-muted">
                      {tag}
                    </span>
                  ))}
                  {hidden > 0 && (
                    <span className="rounded-md px-1 py-0.5 font-mono text-[10px] text-muted">+{hidden}</span>
                  )}
                </div>

                <div className="mt-auto pt-3">
                  {external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {cta}
                    </a>
                  ) : (
                    <Link href={href} className={linkClass}>
                      {cta}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
    <p aria-hidden="true" className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted sm:hidden">
      {pt ? "Deslize para ver mais →" : "Swipe for more →"}
    </p>
    </>
  );
}
