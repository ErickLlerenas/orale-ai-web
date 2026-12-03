import {
  Camera,
  ChartColumn,
  Info,
  KeyRound,
  Package,
  ReceiptText,
  Wallet,
  WifiOff,
} from "lucide-react";
import DownloadCta from "@/components/DownloadCta";
import Faq, { type FaqItem } from "@/components/Faq";
import Footer from "@/components/Footer";
import LandingNav from "@/components/LandingNav";
import HeroTablet from "@/components/HeroTablet";
import { BasePlanCard, ProPlanCard } from "@/components/PlanCards";
import ProSyncVisual from "@/components/ProSyncVisual";
import OnlineStoreVisual from "@/components/OnlineStoreVisual";
import SolutionLinks from "@/components/SolutionLinks";
import StoreBadges from "@/components/StoreBadges";
import { mxn, pricingNow, type PlanSet } from "@/lib/pricing";
import {
  pageMetadata,
  siteDescription,
  siteTitle,
  softwareJsonLd,
} from "@/lib/seo";

/// Cada cuánto se regenera el HTML estático. Es lo que hace que los precios
/// cambien solos el día del aumento sin necesidad de un deploy.
export const revalidate = 600;

export const metadata = pageMetadata({
  path: "/",
  title: siteTitle,
  description: siteDescription,
});

const pillars = [
  {
    num: "01",
    icon: Camera,
    title: "Agrega lo que vendes",
    text: "Toma una foto de tu menú y la IA te ayuda a agregar tus productos y precios. También puedes escribirlos tú.",
  },
  {
    num: "02",
    icon: ReceiptText,
    title: "Toma pedidos y lleva la cuenta",
    text: "Anota qué pidió cada mesa o cliente, imprime el pedido para la cocina y calcula cuánto cobrar.",
  },
  {
    num: "03",
    icon: WifiOff,
    title: "Sigue vendiendo sin internet",
    text: "Si se va el internet, puedes seguir registrando pedidos y cobros en tu celular o tablet. La IA sí necesita conexión.",
  },
];

const extras = [
  { icon: ChartColumn, label: "Cuánto vendiste" },
  { icon: Wallet, label: "Dinero de caja" },
  { icon: Package, label: "Inventario" },
  { icon: KeyRound, label: "Código por empleado" },
];

const proFeatures = [
  {
    num: "01",
    title: "Meseros en su celular",
    text: "Piden desde las mesas. Tú cobras en la caja. El menú se actualiza solo.",
  },
  {
    num: "02",
    title: "Comandas al instante",
    text: "Cada pedido llega a caja.",
  },
  {
    num: "03",
    title: "Comanda en cocina o en caja",
    text: "Con impresora de red, cocina y barra la reciben al momento. Sin ella, se imprime en la caja.",
  },
];

const steps = [
  {
    n: "01",
    title: "Descárgala",
    text: "En tu celular o tablet, en un minuto.",
  },
  {
    n: "02",
    title: "Arma tu menú",
    text: "Con una foto y la IA, o a mano.",
  },
  {
    n: "03",
    title: "Empieza a cobrar",
    text: "El mismo día. Sin enredos.",
  },
];

/// Preguntas de la portada. Los precios salen de `pricingNow()`; las 10 ventas
/// gratis son `freeOrderLimit` en la app.
function faq(prices: PlanSet): FaqItem[] {
  return [
    {
      q: "¿Es gratis?",
      a: `Descargarla es gratis y tus primeras 10 ventas también; después, desde ${mxn(prices.base.monthly)} al mes.`,
    },
    {
      q: "¿Funciona sin internet?",
      a: "Sí. Si se va el internet, puedes seguir registrando pedidos y cobros en tu celular o tablet. La IA sí necesita conexión.",
    },
    {
      q: "¿En qué aparatos funciona?",
      a: "En iPhone y iPad, Android, Windows y Mac.",
    },
    {
      q: "¿Qué incluye Pro?",
      a: (
        <>
          Meseros que piden desde su celular, comandas a cocina o a caja y tu
          menú en línea con pedidos por WhatsApp, por {mxn(prices.pro.monthly)}{" "}
          MXN al mes o {mxn(prices.pro.yearly)} MXN al año. Mira cómo funciona
          la <a href="/app-para-meseros">app para meseros</a>.
        </>
      ),
    },
    {
      q: "¿Necesito impresora de red?",
      a: "No. Con impresora de red, cocina y barra reciben la comanda al momento. Sin ella, los pedidos de los meseros llegan a la caja y ahí se imprime.",
    },
    {
      q: "¿Hace corte de caja?",
      a: (
        <>
          Sí. Cuentas el efectivo y la app te dice si cuadra, si falta o si
          sobra. Aquí te explicamos{" "}
          <a href="/corte-de-caja">cómo hacer el corte de caja</a> paso a paso.
        </>
      ),
    },
  ];
}

export default function Home() {
  const { prices, next, promoEndsLabel, increaseOnLabel } = pricingNow();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd()) }}
      />
      <LandingNav />
      <main>
        <section className="hero">
          <div className="hero-atmosphere" aria-hidden="true">
            <span className="hero-orb hero-orb-a" />
            <span className="hero-orb hero-orb-b" />
            <span className="hero-orb hero-orb-c" />
          </div>

          <div className="hero-content">
            <div className="hero-copy">
              {/* El renglón chico va dentro del h1 a propósito: es lo que la
                  gente busca. Se ve igual que antes (ver .hero h1 .hero-eyebrow). */}
              <h1>
                <span className="hero-eyebrow">
                  Punto de venta para restaurantes y taquerías
                </span>
                Tu menú listo
                <br />
                <em>con una foto.</em>
              </h1>
              <p className="hero-lead">
                La inteligencia artificial carga tus productos y precios desde
                una foto. Tú revisas y empiezas a vender.
              </p>
            </div>

            <div className="hero-visual">
              <HeroTablet />
            </div>

            <div className="hero-cta">
              <div className="hero-rating">
                <span className="hero-rating-stars" aria-hidden="true">★★★★★</span>
                <span>
                  <strong>4.9 estrellas</strong> en{" "}
                  <a href="https://apps.apple.com/mx/app/id6776390828" target="_blank" rel="noopener noreferrer">App Store</a>
                  {" y "}
                  <a href="https://play.google.com/store/apps/details?id=com.oraleai.orale_ai" target="_blank" rel="noopener noreferrer">Play Store</a>
                </span>
              </div>
              <StoreBadges />
            </div>
          </div>
        </section>

        <section id="features" className="pillars">
          <div className="container">
            <h2 className="section-title">Controla los pedidos y las ventas de tu negocio</h2>
            <p className="section-sub">
              Convierte tu celular o tablet en un punto de venta para tu restaurante, cafetería o puesto de comida.
            </p>
            <ol className="pillars-list">
              {pillars.map((p) => (
                <li key={p.num} className="pillar">
                  <span className="pillar-icon" aria-hidden="true">
                    <p.icon size={22} strokeWidth={2.2} />
                  </span>
                  <span className="pillar-num">{p.num}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
            <div className="pillars-also">
              <p>También puedes consultar:</p>
              <ul>
                {extras.map((e) => (
                  <li key={e.label}>
                    <e.icon size={16} strokeWidth={2.2} aria-hidden="true" />
                    {e.label}
                  </li>
                ))}
              </ul>
            </div>
            <SolutionLinks label="Para tu negocio:" />
          </div>
        </section>

        <section id="pro" className="pro-band">
          <div className="container">
            <div className="pro-header">
              <div>
                <p className="pro-eyebrow">Órale AI Pro</p>
                <h2 className="pro-title">
                  Tu equipo conectado. Tu menú en línea.
                </h2>
                <p className="pro-sub">
                  Conecta a tus meseros con cocina y caja, y comparte tu menú para
                  recibir pedidos por WhatsApp. Ambos beneficios incluidos en Pro.
                </p>
              </div>
              <a className="btn btn-pro" href="#precios">
                Ver precios Pro
              </a>
            </div>
            <h3 className="pro-benefit-title">En tu local: meseros, cocina y caja</h3>
            <ProSyncVisual />
            <ol className="pro-points">
              {proFeatures.map((f) => (
                <li key={f.num} className="pro-point">
                  <span className="pro-point-num">{f.num}</span>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="pro-note">
              <Info size={16} aria-hidden="true" />
              <span>
                Los meseros solo necesitan internet en su celular. La impresora de red
                es opcional: sin ella, los pedidos llegan a la caja y ahí se imprime la comanda.
              </span>
            </p>
            <div id="menu-en-linea" className="pro-online-benefit">
              <div>
                <p className="pro-eyebrow">También incluido en Pro</p>
                <h3>Tu tienda en línea, desde la misma app</h3>
                <p>Activa Negocio en línea y comparte tu enlace. Usamos los productos,
                  fotos y teléfono de tu negocio. Tú eliges si aceptas domicilio o solo pedidos para recoger.</p>
              </div>
              <OnlineStoreVisual />
            </div>
            <p className="pro-note">
              <Info size={16} aria-hidden="true" />
              <span>
                El menú en línea necesita internet y WhatsApp; no requiere impresora.
                Estos pedidos se confirman por WhatsApp y no entran automáticamente a caja.
              </span>
            </p>
          </div>
        </section>

        <section id="precios" className="container">
          <h2 className="section-title">Precios claros</h2>
          <p className="section-sub">
            Elige Pro para conectar a tu equipo y recibir pedidos por WhatsApp.
          </p>
          {promoEndsLabel && next && increaseOnLabel && (
            <p className="promo-note">
              <strong>Precio de lanzamiento hasta el {promoEndsLabel}.</strong>{" "}
              El {increaseOnLabel} el plan Órale AI pasa a{" "}
              {mxn(next.base.monthly)} y Pro a {mxn(next.pro.monthly)} al mes.
              Si te suscribes hoy, te quedas en este precio mientras no
              canceles.
              </p>
          )}
          <div className="pricing">
            <BasePlanCard now={prices.base} next={next?.base} />
            <ProPlanCard now={prices.pro} next={next?.pro} />
          </div>
        </section>

        <section id="como" className="como">
          <div className="container">
            <h2 className="section-title">Listo en 3 pasos</h2>
            <p className="section-sub">De cero a cobrando en una tarde.</p>
            <ol className="steps">
              {steps.map((s) => (
                <li className="step" key={s.n}>
                  <span className="step-num">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Faq items={faq(prices)} />

        <DownloadCta />
      </main>

      <Footer />
    </>
  );
}
