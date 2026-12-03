import { landingPages } from "@/lib/landing-pages";
import { supportWhatsApp } from "@/lib/seo";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-inner footer-solutions">
        <nav aria-label="Para tu negocio">
          <strong>Para tu negocio</strong>
          {landingPages.map((page) => (
            <a key={page.path} href={page.path}>
              {page.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="footer-inner">
        <div className="copy">
          © {year} Órale AI (Orale AI)
        </div>
        <nav>
          <a href="/">Inicio</a>
          <a href="/negocio">Ver mi negocio</a>
          <a href="/terminos">Términos y condiciones</a>
          <a href="/privacidad">Aviso de privacidad</a>
          <a href={supportWhatsApp} target="_blank" rel="noopener noreferrer">
            Soporte
          </a>
        </nav>
      </div>
    </footer>
  );
}
