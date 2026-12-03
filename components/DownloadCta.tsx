import StoreBadges from "@/components/StoreBadges";

/// Bloque final de descarga. Lleva id="cta" porque el botón "Descargar" de la
/// barra apunta ahí en todas las páginas de la landing.
export default function DownloadCta() {
  return (
    <section id="cta" className="cta-wrap">
      <div className="container">
        <div className="cta">
          <div className="cta-main">
            <div className="cta-copy">
              <p className="cta-eyebrow">Tu siguiente venta empieza aquí</p>
              <h2>Tu negocio.<br /><em>Todo en una app.</em></h2>
              <p className="cta-lead">
                Carga tu menú, toma pedidos y lleva tus cuentas desde tu
                celular o tablet.
              </p>
              <div className="cta-benefits"><span>Menú con IA</span><span>Mesas y pedidos</span><span>Control de ventas</span></div>
            </div>
            <div className="cta-download">
              <img src="/logo-112.png" alt="" width="56" height="56" />
              <h3>Descarga Órale AI</h3>
              <p>Empieza con tu propio menú.</p>
              <StoreBadges />
            </div>
          </div>
          <div id="negocio" className="cta-owner">
            <div><strong>¿Ya usas Órale AI?</strong><span>Consulta tu negocio si activaste el acceso desde la caja.</span></div>
            <a href="/negocio">Entrar a mi negocio <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
