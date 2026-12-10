import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/context";
import Starfield from "@/components/Starfield";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vinicios-ferreira.vercel.app"),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Vinicios Ferreira",
    title: "Vinicios Ferreira — Engenheiro de Qualidade de Software",
    description:
      "Qualidade começa em questionar. Engenharia de qualidade, automação de testes e produtos digitais.",
    images: ["/opengraph-image"],
  },
  twitter: { card: "summary_large_image" },
  title: "Vinicios Ferreira – Engenheiro de Qualidade de Software",
  description:
    "Portfólio de Vinicios Ferreira. Engenharia de qualidade de software: questionar requisitos, automação de testes, ferramentas de métricas e processos de qualidade.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#070707" },
  ],
};

// Roda antes da primeira pintura (evita o clarão branco de quem usa escuro):
// escolha salva no switch, senão o modo do sistema. Mantida em sincronia com
// hooks/useTheme.ts (mesma chave e mesmos valores).
// O storage pode lançar (navegação privada, cookies bloqueados): nesse caso
// ainda vale o modo do sistema.
const THEME_SCRIPT = `var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark"){try{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){t="light"}}document.documentElement.dataset.theme=t;`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased bg-page text-primary">
        <Starfield />
        <div aria-hidden="true" className="film-grain" />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
