import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /negocio no va aquí: su noindex (app/negocio/layout.tsx) solo cuenta
      // si Google puede leer la página.
      disallow: ["/admin", "/contadores"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
