/// Páginas de la landing por tipo de negocio o por tema. Una sola lista para
/// el sitemap, el pie de página y los enlaces entre ellas.
///
/// `updated` es la fecha del último cambio real del texto: va al sitemap tal
/// cual, para que Google no vea la página "nueva" en cada deploy.
export const landingPages = [
  {
    path: "/app-para-meseros",
    label: "App para meseros",
    updated: "2026-12-03",
  },
  {
    path: "/punto-de-venta-para-taqueria",
    label: "Punto de venta para taquería",
    updated: "2026-12-03",
  },
  {
    path: "/corte-de-caja",
    label: "Corte de caja",
    updated: "2026-12-03",
  },
  {
    path: "/menu-digital-pedidos-whatsapp",
    label: "Menú digital con pedidos por WhatsApp",
    updated: "2026-12-03",
  },
] as const;

export type LandingPath = (typeof landingPages)[number]["path"];
