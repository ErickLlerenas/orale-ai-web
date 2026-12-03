import type { MetadataRoute } from "next";
import { landingPages } from "@/lib/landing-pages";
import { siteUrl } from "@/lib/seo";

/// Fechas fijas: cámbialas solo cuando cambie el texto de esa página. Con
/// `new Date()` cada deploy marcaba todo como recién cambiado y Google deja de
/// creerle a la fecha.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: "2026-12-03",
      changeFrequency: "weekly",
      priority: 1,
    },
    ...landingPages.map((page) => ({
      url: `${siteUrl}${page.path}`,
      lastModified: page.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${siteUrl}/terminos`,
      lastModified: "2026-12-03",
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/privacidad`,
      lastModified: "2026-12-03",
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
