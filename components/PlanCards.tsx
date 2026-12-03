import { discountPct, mxn, type PlanAmounts } from "@/lib/pricing";

/// Precio mensual y anual de un plan, con el precio que viene tachado al lado
/// mientras la promoción siga viva.
///
/// El tachado es el precio FUTURO, no uno que se haya cobrado antes. Por eso el
/// aviso de arriba lleva la fecha: sin ese contexto, el tachado se leería como
/// un precio viejo inventado, que es publicidad engañosa.
function PlanPrice({ now, next }: { now: PlanAmounts; next?: PlanAmounts }) {
  return (
    <>
      <div className="plan-price">
        <span className="amount">{mxn(now.monthly)}</span>
        <span className="period">MXN / mes</span>
        {next && (
          <>
            <s className="amount-next">{mxn(next.monthly)}</s>
            <span className="plan-discount">
              −{discountPct(now.monthly, next.monthly)}%
            </span>
          </>
        )}
      </div>
      <p className="plan-yearly">
        o{" "}
        {next && (
          <>
            <s>{mxn(next.yearly)}</s>{" "}
          </>
        )}
        {mxn(now.yearly)} MXN / año
      </p>
    </>
  );
}

/// Tarjeta del plan Órale AI. Los precios llegan de `pricingNow()`.
export function BasePlanCard({
  now,
  next,
}: {
  now: PlanAmounts;
  next?: PlanAmounts;
}) {
  return (
    <div className="plan-card recommended">
      <span className="plan-ribbon">Recomendado</span>
      <h3 className="plan-name">Órale AI</h3>
      <p className="plan-tagline">Una caja, vende sin internet.</p>
      <PlanPrice now={now} next={next} />
      <ul className="plan-list">
        <li>Órdenes sin límite</li>
        <li>Menú y reportes con IA</li>
        <li>Historial y corte de caja</li>
        <li>Cobra sin internet</li>
      </ul>
      <a className="btn btn-primary plan-cta" href="#cta">
        Empezar
      </a>
      <p className="plan-foot">Ideal si vendes desde un solo equipo</p>
    </div>
  );
}

/// Tarjeta del plan Órale AI Pro. Los precios llegan de `pricingNow()`.
export function ProPlanCard({
  now,
  next,
}: {
  now: PlanAmounts;
  next?: PlanAmounts;
}) {
  return (
    <div className="plan-card featured">
      <h3 className="plan-name">Órale AI Pro</h3>
      <p className="plan-tagline">Meseros y tienda en línea.</p>
      <PlanPrice now={now} next={next} />
      <ul className="plan-list">
        <li>Incluye todo Órale AI</li>
        <li>Cada mesero pide desde su celular</li>
        <li>Las comandas se sincronizan solas</li>
        <li>Comanda directo a cocina (con impresora de red) o en caja</li>
        <li>Tienda en línea con pedidos por WhatsApp</li>
      </ul>
      <a className="btn btn-pro plan-cta" href="#cta">
        Quiero Pro
      </a>
      <p className="plan-foot">Ambos beneficios en una sola suscripción</p>
    </div>
  );
}
