import type { ReactNode } from "react";
import DownloadCta from "@/components/DownloadCta";
import Footer from "@/components/Footer";
import LandingNav from "@/components/LandingNav";
import SolutionLinks from "@/components/SolutionLinks";
import StoreBadges from "@/components/StoreBadges";

/// Marco de las páginas por tipo de negocio: el mismo hero de la portada (sin
/// la tablet), el contenido de cada página, enlaces a las demás y el bloque
/// de descarga. Solo debe haber un h1: el `title` de aquí.
export default function SolutionPage({
  path,
  eyebrow,
  title,
  lead,
  children,
}: {
  path: string;
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <LandingNav />
      <main>
        <section className="hero hero-page">
          <div className="hero-atmosphere" aria-hidden="true">
            <span className="hero-orb hero-orb-a" />
            <span className="hero-orb hero-orb-b" />
            <span className="hero-orb hero-orb-c" />
          </div>
          <div className="hero-content">
            <div className="hero-copy">
              <p className="hero-eyebrow">{eyebrow}</p>
              <h1>{title}</h1>
              <p className="hero-lead">{lead}</p>
            </div>
            <div className="hero-cta">
              <StoreBadges />
            </div>
          </div>
        </section>

        {children}

        <section className="page-links">
          <div className="container">
            <SolutionLinks label="Más para tu negocio:" current={path} />
            <p className="page-home-link">
              <a href="/">Ver todo lo que hace Órale AI</a>
            </p>
          </div>
        </section>

        <DownloadCta />
      </main>
      <Footer />
    </>
  );
}

/// Un bloque de texto con su h2, dentro de la columna de lectura.
export function PageBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="page-block">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
