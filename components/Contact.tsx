"use client";

import { useLanguage } from "@/lib/context";
import Image from "next/image";
import { useInView } from "@/hooks/useInView";
import { AwardIcon, BehanceIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/Icons";

const EMAIL = "mailto:viniciosferreira.ti@gmail.com";

const links = [
  { label: "Email", href: EMAIL, Icon: MailIcon },
  { label: "GitHub", href: "https://github.com/ggvinos", Icon: GitHubIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ggvinos/", Icon: LinkedInIcon },
  { label: "Behance", href: "https://www.behance.net/vinicios", Icon: BehanceIcon },
];

const pill =
  "inline-flex items-center gap-2 rounded-full whitespace-nowrap transition-colors duration-150";

export default function Contact() {
  const { t, lang } = useLanguage();
  const [ref, inView] = useInView();

  return (
    <section id="contact" className="py-16 sm:py-24 border-t border-default">
      <div className="max-w-6xl mx-auto px-6">
        <div
          ref={ref}
          className={`grid items-center gap-12 transition-all duration-700 ease-out lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="min-w-0">
            <div className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-3">
              <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
                {"// "}
                {t.sections.contact}
              </h2>
              <span
                className={`${pill} h-7 border border-[var(--ok-border)] bg-[var(--ok-bg)] px-3 text-[13px] font-medium text-[var(--ok-text)]`}
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--ok-dot)]" />
                {t.contact.status}
              </span>
            </div>

            <p className="text-balance text-3xl font-bold leading-[1.12] tracking-tight text-primary sm:text-4xl lg:text-wrap lg:text-[2.35rem]">
              {t.contact.headline}
            </p>

            <p className="mt-6 max-w-[34rem] text-pretty text-[17px] leading-relaxed text-muted">
              {t.contact.body}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={EMAIL}
                className={`${pill} h-11 bg-[var(--text)] px-5 text-[15px] font-medium text-[var(--bg)] hover:opacity-85`}
              >
                <MailIcon className="h-[18px] w-[18px]" />
                {t.contact.email_label}
              </a>
              <a
                href="/cv-vinicios-ferreira.pdf"
                download="Vinicios-Ferreira-CV.pdf"
                className={`${pill} h-11 border border-[var(--border)] bg-[var(--bg)] px-5 text-[15px] font-medium text-primary shadow-[0_1px_2px_rgba(var(--fg-rgb),0.06)] hover:border-[var(--border-hover)]`}
              >
                <DownloadIcon className="h-[18px] w-[18px]" />
                {t.contact.cv_label}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {links.map(({ label, href, Icon }, i) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("mailto") ? undefined : "_blank"}
                  rel={href.startsWith("mailto") ? undefined : "noopener noreferrer"}
                  style={{ transitionDelay: `${i * 60}ms` }}
                  className={`${pill} h-9 border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-muted hover:border-[var(--border-hover)] hover:text-primary`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </a>
              ))}
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[22rem] rounded-[1.75rem] border border-[var(--border)] bg-[var(--bg)] p-3 shadow-[0_24px_60px_-28px_rgba(var(--fg-rgb),0.35)] lg:ml-auto lg:mr-0">
            <div className="relative aspect-[5/6] overflow-hidden rounded-[1.1rem] bg-surface">
              <Image
                src="/images/portfolio/vinicios.jpg"
                alt={
                  lang === "pt"
                    ? "Retrato em preto e branco de Vinicios Ferreira sorrindo"
                    : "Black and white portrait of Vinicios Ferreira smiling"
                }
                fill
                sizes="340px"
                className="object-cover"
                style={{ objectPosition: "60% 32%" }}
              />
              <span
                className={`${pill} absolute left-3.5 top-3.5 h-8 max-w-[calc(100%-1.75rem)] border border-[var(--border)] bg-[var(--bg-alpha)] px-3 text-[13px] font-medium text-primary backdrop-blur-md`}
              >
                <AwardIcon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.contact.badge}</span>
              </span>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
