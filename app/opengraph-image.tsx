import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

/**
 * Imagem de compartilhamento (WhatsApp, LinkedIn, Slack, Discord...). Mesma
 * linguagem do Hero: céu estrelado, Terra no canto superior direito, lua no
 * inferior esquerdo, nome grande em Inter e rótulos em JetBrains Mono.
 *
 * Fontes e fotos ficam em `og-assets/` (fora de `public`: só o build usa).
 * O satori não lê WebP, por isso as fotos são JPEG recortadas em círculo aqui.
 * Mantenha o texto na metade esquerda: alguns apps cortam as bordas.
 *
 * A saída é JPEG, não PNG: o satori só gera PNG, e uma imagem com fotos fica
 * com ~500 KB, acima do que o WhatsApp mostra de forma confiável (~300 KB).
 * Em JPEG fica por volta de 120 KB.
 */
export const alt = "Vinicios Ferreira — Engenheiro de Qualidade de Software";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const asset = (name: string) => readFile(join(process.cwd(), "og-assets", name));
const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const dataUrl = (b: Buffer, mime: string) => `data:${mime};base64,${b.toString("base64")}`;

// estrelas determinísticas, fora da zona do texto
const STARS = Array.from({ length: 140 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 91.3458 + n * 47.853) * 24634.6345) % 1 + 1) % 1;
  const big = r(3) < 0.1;
  return {
    x: Math.round(r(1) * 1200),
    y: Math.round(r(2) * 630),
    s: big ? 3 : 1 + Math.round(r(5)),
    o: big ? 0.95 : 0.25 + r(4) * 0.55,
  };
}).filter((s) => !(s.x < 760 && s.y > 70 && s.y < 520));

export default async function Image() {
  const png = await render();
  const jpeg = await sharp(png)
    .flatten({ background: "#070707" })
    .jpeg({ quality: 92, progressive: true, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}

async function render() {
  const [interBold, interMedium, mono, earth, moon] = await Promise.all([
    asset("inter-latin-700-normal.woff"),
    asset("inter-latin-500-normal.woff"),
    asset("jetbrains-mono-latin-500-normal.woff"),
    asset("earth.jpg"),
    asset("moon.jpg"),
  ]);

  const res = new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#070707",
        color: "#f2f2f2",
        fontFamily: "Inter",
        overflow: "hidden",
      }}
    >
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.s,
            height: s.s,
            borderRadius: 9999,
            background: "#fff",
            opacity: s.o,
          }}
        />
      ))}

      {/* Terra: anel de órbita e disco cortado no canto, com atmosfera azulada */}
      <div
        style={{
          position: "absolute",
          top: -250,
          right: -210,
          width: 680,
          height: 680,
          borderRadius: 9999,
          border: "1px solid rgba(255,255,255,0.22)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -170,
          right: -130,
          width: 520,
          height: 520,
          borderRadius: 9999,
          overflow: "hidden",
          display: "flex",
          boxShadow:
            "0 0 70px 14px rgba(120,170,255,0.38), 0 0 200px 50px rgba(120,170,255,0.14)",
        }}
      >
        <img src={dataUrl(earth, "image/jpeg")} width={520} height={520} alt="" />
      </div>

      {/* Lua: disco cortado no canto, com brilho cinza */}
      <div
        style={{
          position: "absolute",
          left: -190,
          bottom: -230,
          width: 380,
          height: 380,
          borderRadius: 9999,
          overflow: "hidden",
          display: "flex",
          boxShadow:
            "0 0 60px 10px rgba(240,240,240,0.24), 0 0 160px 36px rgba(240,240,240,0.08)",
        }}
      >
        <img src={dataUrl(moon, "image/jpeg")} width={380} height={380} alt="" />
      </div>

      {/* texto */}
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 70,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            letterSpacing: 3,
            color: "rgba(242,242,242,0.62)",
          }}
        >
          {"// ENGENHARIA DE QUALIDADE DE SOFTWARE"}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 30,
            fontSize: 124,
            fontWeight: 700,
            lineHeight: 0.98,
            letterSpacing: -4,
          }}
        >
          <div style={{ display: "flex" }}>VINICIOS</div>
          <div style={{ display: "flex" }}>FERREIRA</div>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 30,
            fontFamily: "JetBrains Mono",
            fontSize: 32,
            letterSpacing: 1,
            color: "rgba(242,242,242,0.9)",
          }}
        >
          QA Engineer · Builder
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 14,
            fontSize: 28,
            fontWeight: 500,
            color: "rgba(242,242,242,0.62)",
          }}
        >
          Qualidade não nasce nos testes.
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 64,
          bottom: 40,
          display: "flex",
          fontFamily: "JetBrains Mono",
          fontSize: 20,
          letterSpacing: 1,
          color: "rgba(242,242,242,0.5)",
        }}
      >
        vinicios-ferreira.vercel.app
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Inter", data: ab(interBold), weight: 700, style: "normal" },
        { name: "Inter", data: ab(interMedium), weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: ab(mono), weight: 500, style: "normal" },
      ],
    },
  );
  return Buffer.from(await res.arrayBuffer());
}
