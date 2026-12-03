import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  brandName,
  brandNamePlain,
  shareImage,
  siteDescription,
  siteTitle,
  siteUrl,
  stores,
} from "@/lib/seo";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: brandNamePlain,
  keywords: [
    "Orale AI",
    "Órale AI",
    "OraleAI",
    "punto de venta",
    "punto de venta restaurantes",
    "POS",
    "cafeterías",
    "puestos de comida",
  ],
  // Sin canonical, openGraph.url ni robots aquí: el layout los heredaría a
  // todas las páginas. Cada página pública los trae de pageMetadata().
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: brandName,
    locale: "es_MX",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [shareImage.url],
  },
  itunes: { appId: stores.appleId },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-MX" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
