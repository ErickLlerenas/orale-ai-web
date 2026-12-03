import Faq from "@/components/Faq";
import { ProPlanCard } from "@/components/PlanCards";
import SolutionPage, { PageBlock } from "@/components/SolutionPage";
import { mxn, pricingNow } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

/// El precio de Pro sale de `pricingNow()`: hay que regenerar la página para
/// que cambie solo el día del aumento, igual que la portada.
export const revalidate = 600;

const path = "/app-para-meseros";

export const metadata = pageMetadata({
  path,
  title: "App para meseros: comandas desde el celular | Orale AI",
  description:
    "Tus meseros toman la orden en su celular y la comanda llega a cocina o a la caja. Mesas, cuenta por persona y código para meseros con Órale AI Pro.",
});

const steps = [
  {
    n: "01",
    title: "El mesero toma la orden",
    text: "En la mesa, desde su celular. Agrega los platillos y toca Enviar a cocina.",
  },
  {
    n: "02",
    title: "La cuenta llega a la caja",
    text: "Al momento. Si vuelve con otra ronda, se suma a la misma mesa.",
  },
  {
    n: "03",
    title: "La comanda sale en cocina",
    text: "Con impresora de red, cocina y barra la reciben al instante. Sin ella, se imprime en la caja.",
  },
];

export default function WaitersPage() {
  const { prices, next } = pricingNow();

  return (
    <SolutionPage
      path={path}
      eyebrow="Órale AI Pro · Para restaurantes con meseros"
      title={
        <>
          App para meseros:{" "}
          <em>toman la orden en su celular y la comanda llega a cocina</em>
        </>
      }
      lead="Cada mesero pide desde su celular, la cuenta llega sola a la caja y tú cobras ahí. Sin papelitos ni gritos a la cocina."
    >
      <section className="como">
        <div className="container">
          <h2 className="section-title">Cómo funciona el sistema de comandas</h2>
          <p className="section-sub">
            Tres pasos, desde que el cliente pide hasta que sale su comida.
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
          <PageBlock title="Comandas desde el celular, directo a cocina y barra">
            <p>
              Con una impresora de red (WiFi o Ethernet) puedes tener una por
              área. A cada una le asignas sus categorías, por ejemplo tacos a
              cocina y bebidas a barra, y cada área recibe solo lo suyo.
            </p>
            <p>
              Si todavía no tienes impresora de red, no pasa nada: los pedidos
              de los meseros llegan a la caja y ahí se imprime la comanda. La
              impresora Bluetooth solo funciona en la caja; los celulares de
              los meseros imprimen por red.
            </p>
            <p>
              Cuando el mesero regresa a la mesa con otra ronda, solo se
              imprime lo nuevo. Lo que ya está en cocina se ve marcado y no se
              puede cambiar desde su celular. El mesero no cobra: eso siempre
              pasa por la caja.
            </p>
            <p>
              ¿Se cayó el internet? La orden se queda guardada en el celular del
              mesero y llega a la caja en cuanto vuelve la señal, sin
              duplicarse.
            </p>
          </PageBlock>

          <PageBlock title="Mesas y cuenta por persona">
            <p>
              Con la vista Mesas ves el mapa de tu local: las ocupadas se ven
              distinto a las libres. Les puedes poner nombre, como
              «Terraza 1», y si un cliente se cambia, pasas su cuenta a una
              mesa libre.
            </p>
            <p>
              Cualquier mesero puede sumarle una ronda a una mesa ocupada,
              porque la mesa es del local. Las cuentas con nombre propio, como
              las de para llevar, solo las mueve quien las abrió o la caja.
            </p>
            <p>
              Si prendes <strong>De quién es cada platillo</strong>, al tomar la
              orden se marca de quién es cada uno y la comanda sale agrupada por
              persona. Con <strong>Dividir la cuenta por persona</strong>, al
              imprimir sale una cuenta para cada quien y puedes juntar a los
              que pagan juntos.
            </p>
            <p>
              Al final del día, en Reportes ves cuánto vendió cada mesero. Y el{" "}
              <a href="/corte-de-caja">corte de caja</a> lo haces en la caja,
              como siempre.
            </p>
          </PageBlock>

          <PageBlock title="Código para meseros y qué necesitas">
            <p>Así unes a tu equipo:</p>
            <ol>
              <li>
                En la caja, entra a <strong>Ajustes › Equipo</strong> y crea el
                código para meseros.
              </li>
              <li>
                En cada celular, instala Órale AI y entra con{" "}
                <strong>Entrar de otra forma › Soy mesero</strong>.
              </li>
              <li>
                El mesero escribe el código y el PIN que le asignaste en Equipo.
              </li>
            </ol>
            <p>Para trabajar así necesitas:</p>
            <ul>
              <li>
                Una caja: el celular o tablet que se queda en el local, donde
                se cobra.
              </li>
              <li>Internet en el celular de cada mesero.</li>
              <li>
                Impresora de red, si quieres que la comanda salga directo en
                cocina o barra. Es opcional. Para imprimir en ella, el celular
                y la impresora deben estar en el WiFi del local.
              </li>
            </ul>
            <p>
              Los celulares de tus meseros no necesitan su propia suscripción:
              entran con el plan Pro de la caja.
            </p>
          </PageBlock>
        </div>
      </div>

      <section className="page-price">
        <div className="container">
          <h2 className="section-title">Cuánto cuesta</h2>
          <p className="section-sub">
            Los meseros vienen en Órale AI Pro: {mxn(prices.pro.monthly)} MXN al
            mes o {mxn(prices.pro.yearly)} MXN al año. Incluye también tu{" "}
            <a href="/menu-digital-pedidos-whatsapp">
              menú en línea con pedidos por WhatsApp
            </a>
            .
          </p>
          <div className="pricing pricing-single">
            <ProPlanCard now={prices.pro} next={next?.pro} />
          </div>
        </div>
      </section>

      <Faq
        items={[
          {
            q: "¿El mesero puede cobrar desde su celular?",
            a: "No. El mesero toma la orden, manda la comanda y puede volver con más rondas. Cobrar siempre pasa por la caja.",
          },
          {
            q: "¿Necesito impresora de red?",
            a: "No. Sin ella, los pedidos de los meseros llegan a la caja y ahí se imprime la comanda. Con ella, cocina y barra la reciben al momento.",
          },
          {
            q: "¿Qué pasa si se va el internet?",
            a: "La orden se guarda en el celular del mesero y llega a la caja cuando vuelve la señal. No se duplica nada.",
          },
          {
            q: "¿Sirve para una taquería sin meseros?",
            a: (
              <>
                Si cada cliente pide y paga en el mostrador, no necesitas Pro.
                Mira el{" "}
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
