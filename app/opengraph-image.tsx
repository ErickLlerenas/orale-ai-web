import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteUrl } from "@/lib/seo";

/// Imagen al compartir cualquier página (WhatsApp, Facebook, Google).
/// Se genera una vez al hacer build. Cada página la pide por su URL en
/// pageMetadata() (lib/seo.ts), porque Next no hereda openGraph del layout.

export const alt = "Órale AI · Punto de venta para restaurantes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const headline = "Punto de venta para restaurantes";
const subline = "Meseros, comandas a cocina, corte de caja y cobro sin internet";

/// La tipografía de la web (Plus Jakarta Sans) en TTF, solo con las letras que
/// se usan. Si Google Fonts no responde, sale con la letra por defecto: mejor
/// eso que un build roto.
async function jakarta(weight: number, text: string) {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@${weight}&text=${encodeURIComponent(text)}`,
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const font = await fetch(url);
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/og-icon.png"));
  const host = new URL(siteUrl).host;
  const [bold, medium] = await Promise.all([
    jakarta(800, `Órale AI${headline}`),
    jakarta(500, `${subline}${host}`),
  ]);
  const fonts = [
    ...(bold ? [{ name: "Jakarta", data: bold, weight: 800 as const }] : []),
    ...(medium ? [{ name: "Jakarta", data: medium, weight: 500 as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#fffaf6",
          fontFamily: fonts.length ? "Jakarta" : undefined,
          backgroundColor: "#df481c",
          // Degradado solo de izquierda a derecha: los colores de la portada,
          // y el PNG queda ligero (WhatsApp ignora imágenes muy pesadas).
          backgroundImage:
            "linear-gradient(90deg, #b72f12 0%, #df481c 50%, #f16936 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <img
            src={`data:image/png;base64,${logo.toString("base64")}`}
            width={104}
            height={104}
            alt=""
            style={{ borderRadius: 26, boxShadow: "0 10px 30px rgba(80, 20, 0, 0.35)" }}
          />
          <div
            style={{
              display: "flex",
              marginLeft: 28,
              fontSize: 64,
              fontWeight: 800,
              letterSpacing: "-0.03em",
            }}
          >
            Órale
            <span style={{ color: "#ffe08a", marginLeft: 16 }}>AI</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-0.04em",
              maxWidth: 980,
            }}
          >
            {headline}
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 32,
              fontWeight: 500,
              color: "rgba(255, 250, 246, 0.88)",
            }}
          >
            {subline}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 26, fontWeight: 500, color: "rgba(255, 250, 246, 0.75)" }}>
          {host}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
