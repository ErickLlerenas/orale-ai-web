import type { Metadata } from "next";
import { pricingNow } from "./pricing";

/// Marca y URLs para metadatos. Una sola fuente: título, sitemap y JSON-LD.
///
/// La gente busca "orale ai" sin acento. El título visible de la marca sigue
/// siendo Órale; el nombre sin acento va en title/alternateName para que
/// Google no te mezcle solo con Oracle AI.

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://oraleai.vercel.app";

export const brandName = "Órale AI";
export const brandNamePlain = "Orale AI";

export const siteTitle =
  "Punto de venta para restaurantes y taquerías | Orale AI";
export const siteDescription =
  "Punto de venta para restaurantes, taquerías y cafeterías: meseros en su celular, comandas a cocina, corte de caja y cobro sin internet.";

export const stores = {
  apple: "https://apps.apple.com/app/id6776390828",
  appleId: "6776390828",
  google: "https://play.google.com/store/apps/details?id=com.oraleai.orale_ai",
  microsoft:
    "https://apps.microsoft.com/detail/9mwh3bdnf0xt?hl=es-MX&gl=MX",
} as const;

/// El mismo WhatsApp de soporte del pie de página.
export const supportWhatsApp = "https://wa.me/523331041584";

/// Imagen para compartir: la genera app/opengraph-image.tsx.
export const shareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${brandName} · Punto de venta para restaurantes`,
} as const;

/// Metadatos completos de una página pública.
///
/// Next no mezcla `openGraph` ni `twitter` con los del layout: los reemplaza
/// enteros. Por eso cada página lleva aquí su URL, su imagen y su canonical;
/// si solo pusiera el título, al compartirla saldría sin imagen.
export function pageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title,
      description,
      siteName: brandName,
      locale: "es_MX",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage.url],
    },
  };
}

/// Lo que la app hace, tal como ya lo dice la portada.
const features = [
  "Menú con IA a partir de una foto",
  "Pedidos por mesa o por cliente",
  "Comandas impresas para cocina",
  "Cobro sin internet",
  "Historial de ventas y corte de caja",
  "Inventario",
  "Código por empleado",
  "Meseros que piden desde su celular (Pro)",
  "Menú en línea con pedidos por WhatsApp (Pro)",
];

function monthlyOffer(name: string, price: number) {
  return {
    "@type": "Offer",
    name,
    price,
    priceCurrency: "MXN",
    availability: "https://schema.org/InStock",
    url: `${siteUrl}/#precios`,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: "MXN",
      billingDuration: "P1M",
    },
  };
}

export function softwareJsonLd() {
  const { prices } = pricingNow();
  const org = `${siteUrl}/#org`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: brandName,
        alternateName: [brandNamePlain, "OraleAI", "orale ai"],
        url: siteUrl,
        logo: `${siteUrl}/og-icon.png`,
        areaServed: "MX",
        sameAs: [stores.apple, stores.google, stores.microsoft],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          url: supportWhatsApp,
          availableLanguage: "es",
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#app`,
        name: brandName,
        alternateName: [brandNamePlain, "OraleAI"],
        applicationCategory: "BusinessApplication",
        operatingSystem: "iOS, Android, Windows, macOS",
        url: siteUrl,
        description: siteDescription,
        publisher: { "@id": org },
        offers: [
          monthlyOffer(`${brandName} (mensual)`, prices.base.monthly),
          monthlyOffer(`${brandName} Pro (mensual)`, prices.pro.monthly),
        ],
        featureList: features,
        downloadUrl: [stores.apple, stores.google, stores.microsoft],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: brandName,
        alternateName: [brandNamePlain, "OraleAI"],
        url: siteUrl,
        inLanguage: "es-MX",
        publisher: { "@id": org },
      },
    ],
  };
}
