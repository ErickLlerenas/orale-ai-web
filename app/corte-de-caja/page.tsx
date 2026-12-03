import Faq from "@/components/Faq";
import SolutionPage, { PageBlock } from "@/components/SolutionPage";
import { mxn, pricingNow } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

/// El precio sale de `pricingNow()`: hay que regenerar la página para que
/// cambie solo el día del aumento, igual que la portada.
export const revalidate = 600;

const path = "/corte-de-caja";

export const metadata = pageMetadata({
  path,
  title: "Corte de caja en tu restaurante, paso a paso | Orale AI",
  description:
    "Qué es el corte de caja y cómo hacerlo en tu restaurante: fondo inicial, ventas por forma de pago, efectivo esperado contra contado, faltantes, sobrantes y propinas.",
});

export default function CashCutPage() {
  const { prices } = pricingNow();

  return (
    <SolutionPage
      path={path}
      eyebrow="Guía para restaurantes, taquerías y cafeterías"
      title={
        <>
          Cómo hacer el <em>corte de caja</em> de tu restaurante
        </>
      }
      lead="El corte de caja te dice si el dinero que tienes es el que debería haber. Aquí va paso a paso, lo hagas en libreta o en una app."
    >
      <div className="page-body">
        <div className="prose page-prose">
          <PageBlock title="Qué es el corte de caja">
            <p>
              Es el cierre de un turno o de un día: sumas lo que vendiste,
              separas cómo te pagaron y cuentas el efectivo del cajón para ver
              si cuadra con lo que debería haber. Al conteo del efectivo se le
              llama <strong>arqueo</strong>; el corte es cerrar el periodo con
              ese conteo.
            </p>
            <p>Sirve para tres cosas:</p>
            <ul>
              <li>Saber cuánto vendiste de verdad, no a ojo.</li>
              <li>Darte cuenta a tiempo si falta dinero.</li>
              <li>Entregar la caja limpia al siguiente turno.</li>
            </ul>
          </PageBlock>

          <PageBlock title="Paso a paso">
            <h3>1. Anota el fondo inicial</h3>
            <p>
              Es el cambio con el que abres la caja, por ejemplo $500 en
              billetes chicos y monedas. No es venta: lo sumas a lo que debe
              haber en el cajón, pero no a lo que vendiste.
            </p>

            <h3>2. Separa las ventas por forma de pago</h3>
            <p>
              Efectivo, tarjeta y transferencia. Solo el efectivo está en el
              cajón: lo de tarjeta llega con el depósito de tu terminal y la
              transferencia ya está en tu cuenta. Si mezclas todo, nunca te va
              a cuadrar.
            </p>

            <h3>3. Suma las entradas y resta las salidas</h3>
            <p>
              Si metiste cambio a media jornada o sacaste dinero para comprar
              tortillas o pagar el gas, anótalo con su motivo. Una salida sin
              anotar descuadra la caja aunque nadie haya tomado nada.
            </p>

            <h3>4. Calcula el efectivo esperado</h3>
            <p className="page-note">
              <strong>
                Efectivo esperado = fondo inicial + ventas en efectivo +
                propinas en efectivo + entradas − salidas
              </strong>
            </p>
            <p>
              Si el repartidor se queda con lo que cobras de envío, no lo sumes:
              ese dinero no se queda en tu cajón.
            </p>

            <h3>5. Cuenta el efectivo</h3>
            <p>
              Billete por billete y moneda por moneda, de preferencia con otra
              persona presente. Anota el total contado.
            </p>

            <h3>6. Compara: ¿falta o sobra?</h3>
            <p>
              Resta: contado menos esperado. Si da negativo, es un faltante; si
              da positivo, un sobrante. Revisa los dos: un sobrante suele ser
              una venta que no se registró o un cambio mal dado.
            </p>
            <p>
              Un ejemplo: abres con $500, vendes $4,200 en efectivo, te dejan
              $150 de propina en efectivo y sacas $300 para compras. Deberías
              tener 500 + 4,200 + 150 − 300 = $4,550. Si cuentas $4,500, te
              faltan $50.
            </p>

            <h3>7. Separa las propinas</h3>
            <p>
              Decide de antemano cómo se reparten. Las propinas en efectivo
              están en el cajón; las de tarjeta llegan con el depósito de la
              terminal. Llévalas aparte de la venta para que no inflen tus
              números.
            </p>

            <h3>8. Deja el fondo y guarda el corte</h3>
            <p>
              Saca el dinero de la venta, deja el cambio para el siguiente turno
              y guarda el corte con la fecha y el nombre de quien lo hizo.
            </p>
          </PageBlock>

          <PageBlock title="Errores que descuadran la caja">
            <ul>
              <li>Cobrar sin registrar la venta.</li>
              <li>Dar mal el cambio.</li>
              <li>Sacar dinero para compras sin anotarlo.</li>
              <li>Mezclar las propinas con la venta.</li>
              <li>Contar el fondo inicial como si fuera venta.</li>
              <li>Hacer el corte días después, cuando ya nadie se acuerda.</li>
            </ul>
          </PageBlock>

          <PageBlock title="Cómo se hace en Órale AI">
            <p>
              Con <a href="/">Órale AI</a> el corte sale de lo que ya
              registraste durante el día:
            </p>
            <ol>
              <li>
                En <strong>Caja</strong> anotas el fondo inicial y, durante el
                turno, las entradas y salidas de efectivo.
              </li>
              <li>
                Cada venta queda con su forma de pago (efectivo, tarjeta,
                transferencia o mixto) y su propina.
              </li>
              <li>
                Al cerrar, tocas <strong>Arqueo y corte de caja</strong> y
                cuentas el efectivo. Si quieres, cuentas billetes y monedas y
                la app suma por ti.
              </li>
              <li>
                La app calcula el efectivo esperado y te dice si cuadra, si
                falta o si sobra.
              </li>
              <li>
                Escribes el fondo que dejas para el siguiente turno y cierras.
              </li>
            </ol>
            <p>
              El corte trae ventas por método de pago, entradas y salidas,
              propinas del periodo, ticket promedio y productos más vendidos.
              Lo puedes ver o compartir en PDF.
            </p>
            <p>
              Si tienes empleados, tú decides quién puede ver y hacer cortes y
              quién administra el dinero en caja. Viene en el plan Órale AI,
              desde {mxn(prices.base.monthly)} al mes. Si vendes en mostrador,
              mira también el{" "}
              <a href="/punto-de-venta-para-taqueria">
                punto de venta para taquería
              </a>
              .
            </p>
          </PageBlock>
        </div>
      </div>

      <Faq
        items={[
          {
            q: "¿Cada cuándo se hace el corte de caja?",
            a: "Al cerrar cada turno, o al menos una vez al día. Si cambia la persona en la caja, haz uno en cada cambio.",
          },
          {
            q: "¿El fondo inicial cuenta como venta?",
            a: "No. Es el cambio con el que abres: se suma al efectivo esperado, pero no a lo que vendiste.",
          },
          {
            q: "¿Qué hago si me falta dinero?",
            a: "Revisa primero las salidas sin anotar y los cobros con tarjeta que se marcaron como efectivo. Si sigue faltando, anótalo en el corte; no lo tapes con el fondo del día siguiente.",
          },
          {
            q: "¿Y si mis meseros toman las órdenes?",
            a: (
              <>
                El corte se hace igual en la caja, porque ahí se cobra todo.
                Mira cómo funciona la{" "}
                <a href="/app-para-meseros">app para meseros</a> y el{" "}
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
