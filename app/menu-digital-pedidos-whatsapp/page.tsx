import Faq from "@/components/Faq";
import { ProPlanCard } from "@/components/PlanCards";
import SolutionPage, { PageBlock } from "@/components/SolutionPage";
import { mxn, pricingNow } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

/// El precio de Pro sale de `pricingNow()`: hay que regenerar la página para
/// que cambie solo el día del aumento, igual que la portada.
export const revalidate = 600;

const path = "/menu-digital-pedidos-whatsapp";

export const metadata = pageMetadata({
  path,
  title: "Menú digital con pedidos por WhatsApp | Orale AI",
  description:
    "Tu menú en línea: tus clientes arman su pedido y te llega por WhatsApp, ya escrito. Para recoger o a domicilio. Incluido en Órale AI Pro.",
});

const steps = [
  {
    n: "01",
    title: "Prende Pedidos por WhatsApp",
    text: "En la caja, como dueño: Ajustes › Pedidos por WhatsApp. Eliges si aceptas domicilio o solo pedidos para recoger.",
  },
  {
    n: "02",
    title: "Comparte tu enlace",
    text: "Mándalo por WhatsApp, ponlo en tu Facebook o en tu perfil de Google.",
  },
  {
    n: "03",
    title: "Te llega el pedido",
    text: "El cliente arma su pedido y te lo manda a tu WhatsApp, con productos, extras y total.",
  },
];

export default function OnlineMenuPage() {
  const { prices, next } = pricingNow();

  return (
    <SolutionPage
      path={path}
      eyebrow="Órale AI Pro · Menú en línea"
      title={
        <>
          Menú digital para tu restaurante{" "}
          <em>con pedidos por WhatsApp</em>
        </>
      }
      lead="Comparte un enlace con tu menú. Tus clientes eligen desde su celular y te mandan el pedido por WhatsApp, ya escrito."
    >
      <section className="como">
        <div className="container">
          <h2 className="section-title">Cómo funciona</h2>
          <p className="section-sub">
            Activa tu negocio en línea desde la misma app y empieza a recibir
            pedidos.
          </p>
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

      <div className="page-body">
        <div className="prose page-prose">
          <PageBlock title="Tu menú en línea sale de tu app">
            <p>
              Usamos los productos, fotos y teléfono de tu negocio. El menú,
              los precios y las promociones salen de tu app: no capturas nada
              aparte. Cuando cambias un precio o una foto, se publica solo en
              cuanto la caja tiene internet.
            </p>
            <p>
              El menú sigue disponible aunque la app esté cerrada, y los
              pedidos llegan al teléfono que tienes en{" "}
              <strong>Ajustes › Perfil del negocio</strong>. Tus clientes no
              descargan nada: abren tu enlace en el navegador de su celular.
            </p>
          </PageBlock>

          <PageBlock title="Para recoger o a domicilio">
            <p>
              Tú eliges si aceptas pedidos a domicilio o solo para recoger, y
              lo puedes cambiar después. El cliente pone su nombre, su WhatsApp
              y, si es a domicilio, su dirección con referencias.
            </p>
            <p>
              Cuando te llega el pedido, le contestas por WhatsApp, lo
              confirmas y, si es a domicilio, le dices cuánto cuesta el envío.
            </p>
          </PageBlock>

          <PageBlock title="Lo que no hace, para que no haya sorpresas">
            <ul>
              <li>
                <strong>No le cobra al cliente.</strong> El pago lo acuerdan
                ustedes por WhatsApp.
              </li>
              <li>
                <strong>El pedido no entra solo a la caja.</strong> Tú lo
                confirmas. En el mensaje viene un enlace: si lo abres en la
                caja, el pedido queda como cuenta abierta, listo para mandar a
                cocina y cobrar sin volver a capturarlo. Si lo cobras en la
                caja, entra en tu <a href="/corte-de-caja">corte de caja</a>{" "}
                como cualquier otra venta.
              </li>
              <li>
                <strong>Necesita internet y WhatsApp.</strong> No requiere
                impresora.
              </li>
              <li>
                <strong>No salen todos los productos.</strong> Los que se cobran
                por kilo o con precio libre no aparecen en el menú en línea.
              </li>
            </ul>
            <p>
              Para dejar de recibir pedidos, apágalo en{" "}
              <strong>Ajustes › Pedidos por WhatsApp</strong> (necesita
              internet).
            </p>
          </PageBlock>
        </div>
      </div>

      <section className="page-price">
        <div className="container">
          <h2 className="section-title">Incluido en Órale AI Pro</h2>
          <p className="section-sub">
            {mxn(prices.pro.monthly)} MXN al mes o {mxn(prices.pro.yearly)} MXN
            al año. En la misma suscripción vienen tus{" "}
            <a href="/app-para-meseros">meseros en su celular</a>.
          </p>
          <div className="pricing pricing-single">
            <ProPlanCard now={prices.pro} next={next?.pro} />
          </div>
        </div>
      </section>

      <Faq
        items={[
          {
            q: "¿Mis clientes necesitan descargar una app?",
            a: "No. Abren tu enlace en el celular, arman su pedido y lo mandan por WhatsApp.",
          },
          {
            q: "¿Puedo pausar los pedidos?",
            a: "Sí. En Ajustes › Pedidos por WhatsApp lo apagas cuando quieras; necesitas internet para hacerlo.",
          },
          {
            q: "¿Necesito impresora?",
            a: "No. El menú en línea necesita internet y WhatsApp; no requiere impresora.",
          },
          {
            q: "¿Qué pasa si dejo de pagar Pro?",
            a: (
              <>
                Al terminar tu periodo de acceso a Pro, el menú en línea deja
                de estar disponible. Si cancelas la renovación, lo conservas
                durante el periodo que ya pagaste. ¿Vendes sobre todo en
                mostrador? Mira el{" "}
                <a href="/punto-de-venta-para-taqueria">
                  punto de venta para taquería
                </a>
                .
              </>
            ),
          },
        ]}
      />
    </SolutionPage>
  );
}
