import Faq from "@/components/Faq";
import { BasePlanCard } from "@/components/PlanCards";
import SolutionPage, { PageBlock } from "@/components/SolutionPage";
import { mxn, pricingNow } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

/// El precio sale de `pricingNow()`: hay que regenerar la página para que
/// cambie solo el día del aumento, igual que la portada.
export const revalidate = 600;

const path = "/punto-de-venta-para-taqueria";

export const metadata = pageMetadata({
  path,
  title: "Punto de venta para taquería | Orale AI",
  description:
    "Cobra rápido en el mostrador, aunque se vaya el internet. Menú con una foto, para llevar y a domicilio, propinas, inventario y corte de caja.",
});

export default function TaqueriaPage() {
  const { prices, next } = pricingNow();

  return (
    <SolutionPage
      path={path}
      eyebrow="Para taquerías, fondas y puestos de comida"
      title={
        <>
          Punto de venta para taquería:{" "}
          <em>cobra rápido, aunque se vaya el internet</em>
        </>
      }
      lead="Convierte tu celular o tablet en la caja de tu taquería. Tomas el pedido, cobras y sigues vendiendo aunque se caiga la señal."
    >
      <div className="page-body">
        <div className="prose page-prose">
          <PageBlock title="Mostrador o mesas, para llevar y a domicilio">
            <p>
              En <strong>Ajustes › Vista de venta</strong> eliges cómo
              trabajas:
            </p>
            <ul>
              <li>
                <strong>Mostrador:</strong> cada cliente pide y paga su orden.
                Para taquerías, cafés y comida para llevar.
              </li>
              <li>
                <strong>Mesas:</strong> abres una cuenta por mesa y la cobras al
                final. Para cuando tus clientes se sientan a comer.
              </li>
            </ul>
            <p>
              Si prendes <strong>Imprimir cuenta al cobrar</strong>, el ticket
              sale solo en cuanto cobras, como en una taquería de mostrador.
            </p>
            <p>
              Para pedidos que se van, toca <strong>Para llevar</strong> y elige
              Recoger o A domicilio. La comanda sale marcada con RECOGER o A
              DOMICILIO para que en cocina sepan que va empacado. A tus clientes
              de domicilio los guardas con nombre, teléfono y dirección, y cada
              uno puede tener varios domicilios. Si cobras envío, se suma al
              total y sale en el ticket, pero no cuenta como venta: lo ves
              aparte en el corte.
            </p>
            <p>
              Y si se va el internet, sigues registrando pedidos y cobros en tu
              celular o tablet. Solo la IA necesita conexión.
            </p>
          </PageBlock>

          <PageBlock title="Tu menú listo con una foto">
            <p>
              Toma una foto de tu menú y la IA te ayuda a agregar tus productos
              y precios. Tú revisas y empiezas a vender. También los puedes
              escribir a mano.
            </p>
            <ul>
              <li>
                <strong>Tamaños:</strong> un mismo producto con precios
                distintos, como Chico y Grande.
              </li>
              <li>
                <strong>Salsas y extras:</strong> los creas una vez como
                modificadores y los usas en varios productos.
              </li>
              <li>
                <strong>Por kilo:</strong> para carnitas o barbacoa. Pones el
                precio del kilo y al vender escribes los kilos o el importe; la
                app calcula lo otro.
              </li>
              <li>
                <strong>Promociones:</strong> un 2x1 en tacos los martes se
                aplica solo al vender.
              </li>
            </ul>
          </PageBlock>

          <PageBlock title="Cobra como te paguen">
            <p>
              Al cobrar eliges cómo te pagaron: efectivo, tarjeta,
              transferencia o una mezcla. Con efectivo escribes con cuánto paga
              y la app te dice el cambio. Ahí mismo puedes poner un descuento
              (porcentaje o cantidad) y agregar la propina.
            </p>
            <p className="page-note">
              Órale AI registra cómo te pagaron, pero no cobra tarjetas. Si te
              pagan con tarjeta, cobras con tu terminal de siempre y en la app
              lo marcas como tarjeta.
            </p>
            <p>
              Para imprimir, conecta una impresora Bluetooth en la caja: no
              necesita WiFi. En iPhone debe ser Bluetooth BLE 4.0, y en Windows
              la impresora va por USB o por red.
            </p>
          </PageBlock>

          <PageBlock title="Inventario y corte de caja">
            <p>
              Si se te acaba algo, lo apagas y deja de aparecer al vender. Para
              llevar la cuenta de piezas, activa{" "}
              <strong>Controlar existencias</strong> en el producto: pones
              cuántas tienes y se descuentan solas al cobrar.
            </p>
            <p>
              Al cerrar, haces el arqueo y corte de caja: cuentas el efectivo y
              la app te dice si cuadra, si falta o si sobra. Lo puedes ver o
              compartir en PDF. Si nunca lo has hecho, aquí te explicamos{" "}
              <a href="/corte-de-caja">cómo hacer el corte de caja</a>.
            </p>
            <p>
              En Reportes ves cuánto vendiste, el ticket promedio, las formas
              de pago y las propinas del periodo que elijas.
            </p>
          </PageBlock>
        </div>
      </div>

      <section className="page-price">
        <div className="container">
          <h2 className="section-title">Cuánto cuesta</h2>
          <p className="section-sub">
            Descargarla es gratis y tus primeras 10 ventas también; después,{" "}
            {mxn(prices.base.monthly)} MXN al mes o {mxn(prices.base.yearly)}{" "}
            MXN al año.
          </p>
          <div className="pricing pricing-single">
            <BasePlanCard now={prices.base} next={next?.base} />
          </div>
        </div>
      </section>

      <Faq
        items={[
          {
            q: "¿Necesito internet para vender?",
            a: "No. Pedidos y cobros funcionan sin internet. Solo la IA, como armar el menú con una foto, necesita conexión.",
          },
          {
            q: "¿Acepta pagos con tarjeta?",
            a: "La app no cobra tarjetas: registra si te pagaron en efectivo, con tarjeta, por transferencia o con una mezcla. El cobro con tarjeta lo haces con tu terminal.",
          },
          {
            q: "¿Sirve para una fonda o un puesto?",
            a: "Sí. Si cada cliente pide y paga, usa Mostrador. Si se sientan a comer y pagan al final, usa Mesas.",
          },
          {
            q: "¿Y si tengo meseros?",
            a: (
              <>
                Con Órale AI Pro cada mesero pide desde su celular y la comanda
                llega a cocina. Mira la{" "}
                <a href="/app-para-meseros">app para meseros</a>. Si quieres
                recibir pedidos por WhatsApp, también viene en Pro:{" "}
                <a href="/menu-digital-pedidos-whatsapp">
                  menú digital con pedidos por WhatsApp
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
