"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Upload, Download, AlertCircle, LogOut, CreditCard, Info, CircleCheck, CalendarDays, ChevronLeft, ChevronRight, ChevronDown, Check } from "lucide-react";
import { money, parseReport, appleSales, reportKey, paymentAmount, incomeFigures, missingAppleFiles, type Report } from "@/lib/accounting/ledger.mjs";
import Image from "next/image";
import styles from "./accounting.module.css";

import BankStatement from "./BankStatement";
import { groupAppleFiles, monthPending } from "@/lib/accounting/month-review.mjs";
import { receiptCategories, type BankReceipt } from "@/lib/accounting/bank-receipts.mjs";
import type { NuReview } from "@/lib/accounting/nu-ledger.mjs";
import { expensePesos } from "@/lib/accounting/expense-pesos.mjs";
import { mergeBankDocuments, bankCategory, bankLabels, reconcileBank } from "@/lib/accounting/bank-ledger.mjs";
import { nuView } from "@/lib/accounting/nu-ledger.mjs";
import type { BankDocument, BankRow } from "@/lib/accounting/bank-ledger.mjs";

const AdminView = createContext(false);
const PlatformUpload = createContext<{choose:(title:string)=>void;loaded:Set<string>;busy:boolean}>({choose:()=>{},loaded:new Set(),busy:false});
const PesoAmounts = createContext<Record<string,number|null>>({});
const DepositDates = createContext<Record<string,string>>({});
// Reports whose charge was found in the Banamex business account.
const BankConfirmed = createContext<Set<string>>(new Set());
const downloadGuides: Record<string, { href: string; steps: string; file: string; detail: string | null }> = {
  "Google Play": {
    "href": "https://play.google.com/console/u/0/developers/6708397449839658524/download-reports/financial",
    "steps": "Descargar informes → Finanzas → Informes de ganancias → abre el año y el mes → descarga y descomprime el ZIP.",
    "file": "Sube solo PlayApps_AAAAMM.csv.",
    "detail": "Abre en esta web el mes en que recibiste el depósito y sube ese CSV. Ya no necesitas account_activities. El neto del archivo se confirma con tu banco."
  },
  "App Store": {
    "href": "https://appstoreconnect.apple.com/itc/payments_and_financial_reports",
    "steps": "Pagos e informes financieros → abre el pago recibido → selecciona su periodo y descarga el informe financiero.",
    "file": "3 archivos: financial_report.csv + FD_94105360_MMYY.txt + MexicoCommissionInvoice-MM-AAAA-94105360.pdf.",
    "detail": "Sube primero financial_report.csv y después el detalle y la factura de comisión del mismo periodo. El CSV confirma el depósito, el detalle aporta las ventas y la factura aporta la comisión y su IVA exactos. Ninguno reúne todo en un solo archivo."
  },
  "Stripe": {
    "href": "https://dashboard.stripe.com/acct_1Tr1ycPl6RX2hOkm/payouts",
    "steps": "Depósitos (Payouts) → abre el depósito recibido → exporta sus movimientos en CSV.",
    "file": "Archivo: transfers.csv, con cargos, comisiones y neto.",
    "detail": "Es el mismo tipo de archivo cargado este mes. Si hay varios depósitos, los movimientos del mes deben quedar reunidos en un solo CSV; la web conserva un reporte por periodo."
  },
  "Mercado Libre Afiliados": {
    "href": "https://www.mercadolibre.com.mx/afiliados/payments",
    "steps": "Ingresos → abre el pago del mes → descarga su comprobante fiscal.",
    "file": "Archivo: paycheck-…-MLM.pdf (CFDI).",
    "detail": null
  },
  "Cursor AI": {
    "href": "https://cursor.com/dashboard/billing",
    "steps": "Billing → historial de facturas → abre cada factura pagada en el mes → descarga Invoice.",
    "file": "Archivo: Invoice en PDF, como los cursor-invoice-….pdf cargados.",
    "detail": "Sube todas las facturas pagadas en el mes. Elige Invoice, no Receipt."
  },
  "ChatGPT": {
    "href": "https://chatgpt.com/settings/billing",
    "steps": "Facturación → Administrar suscripción → historial de facturas → abre cada pago → descarga Receipt.",
    "file": "Archivo: Receipt-….pdf (recibo de pago).",
    "detail": "Sube los recibos del mes; puedes seleccionarlos todos juntos. Elige Receipt, no Invoice."
  },
  "Facebook Ads": {
    "href": "https://adsmanager.facebook.com/adsmanager/billing_hub/payment_activity?asset_id=242779225906555&business_id=865322613094575&payment_account_id=242779225906555&placement=BILLING_HUB",
    "steps": "Actividad de pago → selecciona el mes completo → descarga el resumen de facturación en CSV.",
    "file": "Archivo: AAAA-MM-DD--AAAA-MM-DD_Resumen_Facturación.csv.",
    "detail": "Sube un resumen del mes completo, no los PDF de cada cobro."
  },
  "Claude": {
    "href": "https://claude.ai/settings/billing",
    "steps": "Configuración → Facturación → Invoices → Download PDF del cobro del mes.",
    "file": "Archivo: Invoice-….pdf.",
    "detail": "El importe en pesos se toma del cargo en Banamex."
  },
  "Cloudflare": {
    "href": "https://dash.cloudflare.com/?to=/:account/billing/invoices",
    "steps": "Billing → Invoices → descarga el PDF del cobro del mes.",
    "file": "Archivo: la factura en PDF.",
    "detail": "Cobra en dólares; el importe en pesos se toma del cargo en Banamex."
  },
  "RevenueCat": {
    "href": "https://app.revenuecat.com/",
    "steps": "Configuración de la cuenta → Billing → descarga la factura del cobro del mes.",
    "file": "Archivo: la factura en PDF.",
    "detail": "Cobra en dólares; el importe en pesos se toma del cargo en Banamex."
  },
  "ElevenLabs": {
    "href": "https://elevenlabs.io/app/subscription",
    "steps": "Suscripción → historial de facturas → descarga la factura del cobro del mes.",
    "file": "Archivo: la factura en PDF.",
    "detail": "Cobra en dólares; el importe en pesos se toma del cargo en Banamex."
  },
  "Contabilidad": {
    "href": "",
    "steps": "Pide a tus contadores la factura de sus honorarios del mes.",
    "file": "Archivo: el PDF o el XML de la factura.",
    "detail": null
  },
  "Supabase": {
    "href": "https://supabase.com/dashboard/org/jaddfmfmvtdzyuhexakn/billing",
    "steps": "Billing → historial de facturas → abre el pago del mes → descarga Receipt.",
    "file": "Archivo: Receipt-….pdf, como Receipt-AZSTCI-00012.pdf.",
    "detail": "Elige Receipt, no Invoice: el recibo confirma el pago."
  },
  "Google Cloud": {
    "href": "https://console.cloud.google.com/billing/012CD5-09C255-197CEF/invoices/prepaidDocuments?organizationId=0",
    "steps": "Facturas → Prepago: AI Studio → marca los documentos del mes → Descargar elementos seleccionados → incluye Documentos relacionados.",
    "file": "Sube un solo ZIP: google-payments-document-center-download_….zip.",
    "detail": "No lo descomprimas. La web lee los XML, evita duplicados y separa los ajustes de los cargos. Selecciona todos los documentos del mes."
  }
};
function UploadButton({title}:{title:string}) {
  const admin=useContext(AdminView),state=useContext(PlatformUpload);
  if(!admin)return null;
  return <button type="button" className={styles.csv} disabled={state.busy} onClick={()=>state.choose(title)}><Upload/>{state.loaded.has(title)?"Agregar o reemplazar":"Subir archivos"}</button>;
}

function DownloadGuide({ title }: { title: string }) {
  const admin = useContext(AdminView);
  const guide = downloadGuides[title];
  if (!admin || !guide) return null;
  return <><UploadButton title={title}/><details className={styles.downloadGuide}>
    <summary>Cómo descargar</summary>
    <div className={styles.downloadHelp}>
      <strong>{title}</strong>
      <p>{guide.steps}</p>
      <p className={styles.downloadFile}>{guide.file}</p>
      {guide.detail && <p>{guide.detail}</p>}
      {guide.href && <a href={guide.href} target="_blank" rel="noopener noreferrer">Abrir sitio de descarga ↗</a>}
    </div>
  </details></>;
}

const periodName = (value: string) => {
  const label = new Date(`${value}-15T12:00:00`).toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
};
const spanishMonths=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
function MonthPicker({month,disabled,onChange}:{month:string;disabled:boolean;onChange:(value:string)=>void}) {
  const [open,setOpen]=useState(false),[year,setYear]=useState(Number(month.slice(0,4)));
  const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open)return;
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);trigger.current?.focus();}};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  return <div ref={root} className={styles.monthPicker} lang="es">
    <button ref={trigger} type="button" className={styles.monthTrigger} disabled={disabled} aria-label={`Elegir mes: ${periodName(month)}`} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?"accounting-month-picker":undefined} onClick={()=>{setYear(Number(month.slice(0,4)));setOpen(!open);}}><CalendarDays/><span>{spanishMonths[Number(month.slice(5))-1]} {month.slice(0,4)}</span><ChevronDown/></button>
    {open&&<div id="accounting-month-picker" role="dialog" aria-label="Elegir mes" className={styles.monthPopover}>
      <div className={styles.monthYear}><button type="button" aria-label="Año anterior" disabled={year<=1900} onClick={()=>setYear(year-1)}><ChevronLeft/></button><strong>{year}</strong><button type="button" aria-label="Año siguiente" disabled={year>=9999} onClick={()=>setYear(year+1)}><ChevronRight/></button></div>
      <div className={styles.monthGrid}>{spanishMonths.map((name,index)=>{const value=`${year}-${String(index+1).padStart(2,"0")}`;return <button type="button" key={name} aria-pressed={value===month} onClick={()=>{onChange(value);setOpen(false);trigger.current?.focus();}}>{name}</button>;})}</div>
    </div>}
  </div>;
}

async function request(platform: string, body?: object) {
  const response = await fetch(`/contadores/api?view=report&platform=${platform}`, body ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  } : { cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error || "No se pudo abrir el informe."), { replaceRequired: data.replaceRequired });
  return data as { reports: Report[]; version: string; period?: string; platform?: string; label: string };
}
const usd = (cents: number) => `${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)} USD`;
const invoiceDate = (period: string) => new Date(`${period}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }).replace(".", "");

// The month being closed is always the previous one.
const closingMonth = () => {
  const today = new Date(), previous = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  return `${previous.getFullYear()}-${String(previous.getMonth() + 1).padStart(2, "0")}`;
};
const monthName = (value: string) => new Date(`${value.slice(0, 7)}-15T12:00:00`).toLocaleDateString("es-MX", { month: "long" });
const platformOf = (report: Report) => report.kind === "earnings" || !report.kind ? "play" : report.kind;

function unconfirmedPlay(report: Report) {
  return report.kind === "earnings" && report.receipt?.source !== "bank" && report.receipt?.source !== "user";
}

function depositOf(report: Report) {
  return paymentAmount(report) ?? report.totals.closing;
}
function vatDue(report: Report) {
  return report.kind === "apple" && missingAppleFiles(report).length > 0 ? null : incomeFigures(report).preliminaryVat;
}

function AppleFileStatus({ report }: { report: Report }) {
  const missing = missingAppleFiles(report);
  if (missing.length === 0) return null;
  return <p className={styles.fileStatus} role="status"><strong>{missing.length === 1 ? "Falta 1 archivo" : `Faltan ${missing.length} archivos`}</strong>: {missing.join("; ")}.<span>El desglose de Apple está incompleto.</span></p>;
}

function DepositLine({ report }: { report: Report }) {
  const confirmed = useContext(DepositDates)[reportKey(report)];
  const date = confirmed || report.receipt?.date;
  const sales = report.kind === "earnings" || report.kind === "apple" ? `Ventas de ${monthName(report.period)}` : null;
  return <p className={styles.depositLine}>{date ? <>Depositado el {invoiceDate(date)}</> : "Sin fecha de depósito"}{confirmed && <Check aria-label="Confirmado con Banamex"/>}{sales && <span>{sales}</span>}</p>;
}

function Figures({ report, onDownload, title }: { report: Report; title: string; onDownload: (report: Report) => void }) {
  const mercado = report.kind === "mercado";
  const figures = incomeFigures(report);
  if (report.kind === "apple" && missingAppleFiles(report).length > 0) {
    figures.preliminaryVat = null;
    figures.salesVat = null;
    if (!report.salesSource) figures.sales = null;
    if (!report.commissionSource) { figures.fee = null; figures.feeVat = null; }
  }
  const deposit = depositOf(report);
  const rows: { label: string; amount: number | null; hint?: string; kind?: "due" | "deposit" }[] = mercado ? [
    { label: "Ingreso antes de impuestos", amount: report.totals.credit },
    { label: "IVA trasladado", amount: report.totals.tax },
    { label: "IVA retenido", amount: report.totals.other },
    { label: "ISR retenido", amount: report.totals.debit },
    { label: "IVA estimado", amount: figures.preliminaryVat, hint: "IVA trasladado − IVA retenido", kind: "due" },
    { label: unconfirmedPlay(report) ? "Neto del reporte" : "Depositado en la cuenta", amount: deposit, kind: "deposit" },
  ] : [
    { label: "Ventas", amount: figures.sales, hint: "con IVA" },
    { label: "IVA de las ventas", amount: figures.salesVat },
    { label: "Comisión", amount: figures.fee },
    { label: "IVA de la comisión", amount: figures.feeVat },
    { label: "IVA estimado", amount: figures.preliminaryVat, hint: figures.preliminaryVat == null ? (report.kind === "apple" ? "Faltan archivos de Apple" : "Falta el detalle de ventas") : "IVA de las ventas − IVA de la comisión", kind: "due" },
    { label: unconfirmedPlay(report) ? "Neto del reporte" : "Depositado en la cuenta", amount: deposit, kind: "deposit" },
  ];
  return <>
    <DepositLine report={report}/>
    {report.kind === "apple" && <AppleFileStatus report={report}/>}
    <dl className={styles.breakdown}>
      {rows.map(row => <div key={row.label} className={row.kind === "deposit" ? styles.deposit : row.kind === "due" ? styles.due : undefined}><dt><span>{row.label}{row.hint && <small>{row.hint}</small>}</span></dt><dd>{row.amount == null ? "Pendiente" : money(row.amount)}</dd></div>)}
    </dl>
    {report.difference !== 0 && <div className={styles.error} role="alert"><AlertCircle/>Diferencia de {money(report.difference)}</div>}
    <div className={styles.downloadActions}><button type="button" className={styles.csv} onClick={() => onDownload(report)}><Download/>{mercado ? "PDF" : "CSV"}</button><DownloadGuide title={title}/></div>
  </>;
}

function CardTag({ card }: { card: "personal" | "negocio" }) {
  const personal = card === "personal";
  return <span className={personal ? styles.personal : styles.negocio}>
    <CreditCard aria-hidden="true"/>
    {personal ? "Tarjeta personal" : "Tarjeta de negocio"}
  </span>;
}

function IncludedVatNote({amount}:{amount:number}) {
  return <div className={`${styles.foreignVatNote} ${styles.successVatNote}`} role="note"><CircleCheck aria-hidden="true"/><p>Este total incluye {money(amount)} MXN de IVA.</p></div>;
}

function ForeignVatNote({name}:{name:string}) {
  return <div className={styles.foreignVatNote} role="note"><Info aria-hidden="true"/><p>{name} no trae IVA mexicano. Al ser un servicio del extranjero, hay que revisar si se declara IVA por importación de servicios.</p></div>;
}

function ExpenseTable({children}:{children:ReactNode}) {
  return <div className={styles.expenseTableWrap}><dl className={`${styles.breakdown} ${styles.expenseTable}`}><div className={styles.expenseHead}><dt><span>Fecha</span><span>Tarjeta</span><span>Comprobante</span></dt><dd>Importe</dd></div>{children}</dl></div>;
}

function DollarAmount({reports,total=false}:{reports:Report[];total?:boolean}) {
  const pesos=useContext(PesoAmounts), complete=reports.every(r=>pesos[reportKey(r)]!=null);
  const original=usd(reports.reduce((sum,r)=>sum+r.totals.closing,0));
  return <>{complete?`${money(reports.reduce((sum,r)=>sum+(pesos[reportKey(r)]||0),0))} MXN`:original}<small>{complete?`${total?"Comprobantes":"Comprobante"}: ${original}`:"Falta identificar el cargo en pesos"}</small></>;
}

function ExpenseCard({card}:{card:string}) {
  return card==="6271"?<CardTag card="negocio"/>:card==="0698"?<CardTag card="personal"/>:<span>{card?`Tarjeta ···· ${card}`:"Tarjeta no indicada"}</span>;
}

function ExpenseSection({title,reports,month,onDownload,file,fallback="",dollars=false}:{title:string;reports:Report[];month:string;onDownload:(report:Report)=>void;file:string;fallback?:string;dollars?:boolean}) {
  const confirmed=useContext(BankConfirmed);
  const paid=reports.filter(report=>report.receipt?.month===month&&!report.isAdjustment).sort((a,b)=>a.period.localeCompare(b.period));
  if(paid.length===0)return null;
  const vat=paid.reduce((sum,report)=>sum+(report.totals.tax||0),0);
  return <section className={styles.entry}>
    <div className={styles.row}><h2>{title}</h2></div>
    <ExpenseTable>
      {paid.map(report=><div key={reportKey(report)}><dt><span>{invoiceDate(report.receipt?.date||report.documentDate||report.period.slice(0,10))}</span><ExpenseCard card={report.receipt?.cardLast4||report.cardLast4||(confirmed.has(reportKey(report))?"6271":fallback)}/><button type="button" className={styles.csv} onClick={()=>onDownload(report)}><Download/>{file}</button></dt><dd>{dollars?<DollarAmount reports={[report]}/>:`${money(report.totals.closing)} MXN`}</dd></div>)}
      <div className={styles.deposit}><dt><span>{dollars?"Total":"Total pagado"}</span></dt><dd>{dollars?<DollarAmount reports={paid} total/>:`${money(paid.reduce((sum,report)=>sum+report.totals.closing,0))} MXN`}</dd></div>
    </ExpenseTable>
    {vat>0?<IncludedVatNote amount={vat}/>:<ForeignVatNote name={title}/>}
    <div className={styles.downloadActions}><DownloadGuide title={title}/></div>
  </section>;
}

function FacebookExpenses({ reports, month, onDownload }: { reports: Report[]; month: string; onDownload: (report: Report) => void }) {
  const paid = reports.filter(report => report.receipt?.month === month).sort((a, b) => a.period.localeCompare(b.period));
  if (paid.length === 0) return null;
  return <section className={styles.entry}>
    <div className={styles.row}><h2>Facebook Ads</h2></div>
    {paid.map(report => <div key={reportKey(report)}>
      <ExpenseTable>
        {report.rows.map(row => <div key={row.line}><dt><span>{invoiceDate(row.iso || row.date)}</span><CardTag card="negocio"/><span className={styles.noReceipt}>—</span></dt><dd>{money(row.amount)} MXN</dd></div>)}
        <div className={styles.deposit}><dt><span>Total pagado</span></dt><dd>{money(report.totals.closing)} MXN</dd></div>
      </ExpenseTable>
      {report.totals.tax>0?<IncludedVatNote amount={report.totals.tax}/>:<ForeignVatNote name="Facebook Ads"/>}
      <div className={styles.downloadActions}><button type="button" className={styles.csv} onClick={() => onDownload(report)}><Download/>CSV</button><DownloadGuide title="Facebook Ads"/></div>
    </div>)}
  </section>;
}

function BankExpenses({title,rows,loading,receipts,month,missing="Falta",foreign=false,note}:{title:string;rows:BankRow[];loading:boolean;receipts:BankReceipt[];month:string;missing?:string;foreign?:boolean;note?:string}) {
  if(loading||rows.length===0)return null;
  return <section className={styles.entry}>
    <div className={styles.row}><h2>{title}</h2></div>
    <ExpenseTable>
      {rows.map((row,index)=>{const receipt=receipts.find(item=>item.rowId===row.id);return <div key={row.id||index}><dt><span>{invoiceDate(row.date)}</span><CardTag card="negocio"/>{receipt?<a className={styles.csv} href={`/contadores/receipts?month=${month}&id=${receipt.id}`}><Download/>{receipt.type==="xml"?"XML":"PDF"}</a>:<span className={styles.noReceipt}>{missing}</span>}</dt><dd>{money(-row.amount)} MXN</dd></div>;})}
      <div className={styles.deposit}><dt><span>Total pagado</span></dt><dd>{money(rows.reduce((sum,row)=>sum-row.amount,0))} MXN</dd></div>
    </ExpenseTable>
    {foreign&&<ForeignVatNote name={title}/>}
    {note&&<div className={styles.foreignVatNote} role="note"><Info aria-hidden="true"/><p>{note}</p></div>}
    <div className={styles.downloadActions}><DownloadGuide title={title}/></div>
  </section>;
}

function NoPayments({titles,heading="Sin pagos este mes"}:{titles:string[];heading?:string}) {
  const admin=useContext(AdminView);
  if(titles.length===0)return null;
  return <section className={styles.entry}>
    <div className={styles.row}><h2>{heading}</h2></div>
    {!admin&&<p className={styles.taxNote}>{titles.join(", ")}</p>}
    {admin&&titles.map(title=><div className={styles.downloadActions} key={title}><span className={styles.missing}>{title}</span><DownloadGuide title={title}/></div>)}
  </section>;
}

// Only platforms that deposited this month get a card; the rest are listed under "Sin depósitos este mes".
function Platform({ title, reports, month, onDownload, unfiled }: { title: string; reports: Report[]; month: string; onDownload: (report: Report) => void; unfiled: BankRow[] }) {
  const paid = reports.filter(report => report.receipt?.month === month).sort((a, b) => a.period.localeCompare(b.period));
  if (paid.length === 0 && unfiled.length === 0) return null;
  return <section className={styles.entry}>
    <div className={styles.row}><div className={styles.name}><h2>{title}</h2></div></div>
    {unfiled.map(row => <p key={row.id} className={styles.fileStatus} role="status"><strong>Falta el archivo</strong> del depósito de {money(row.amount)} del {invoiceDate(row.date)}.</p>)}
    {paid.length === 0 && <div className={styles.downloadActions}><DownloadGuide title={title}/></div>}
    {paid.map(report => <Figures title={title} key={reportKey(report)} report={report} onDownload={onDownload}/>)}
  </section>;
}

export default function AccountingPortal({ role, local = false }: { role: "owner" | "reader"; local?: boolean }) {
  const [month, setMonth] = useState(closingMonth);
  const [play, setPlay] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [apple, setApple] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [stripe, setStripe] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [mercado, setMercado] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [cursor, setCursor] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [chatgpt, setChatgpt] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [google, setGoogle] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [cloud, setCloud] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [supabase, setSupabase] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [facebook, setFacebook] = useState<{ reports: Report[]; version: string }>({ reports: [], version: "" });
  const [bankFiles, setBankFiles] = useState<{documents:BankDocument[];version:string}>({documents:[],version:""});
  const [nuFiles,setNuFiles]=useState<NuReview>({rows:[],sources:[],version:""});
  const [bankAccount,setBankAccount]=useState<"negocio"|"personal">("negocio");
  const [bankLoading,setBankLoading] = useState(true);
  const [receiptFiles,setReceiptFiles]=useState<{receipts:BankReceipt[];version:string}>({receipts:[],version:""});
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"ingresos" | "gastos" | "banco">("ingresos");
  const [uploadReview,setUploadReview]=useState<{files:File[];labels:string[];month:string;bank:boolean}|null>(null);
  const uploadTarget=useRef("");
  const input = useRef<HTMLInputElement>(null);
  const incomeSections=[{kind:"play",title:"Google Play",reports:play.reports},{kind:"apple",title:"App Store",reports:apple.reports},{kind:"stripe",title:"Stripe",reports:stripe.reports},{kind:"mercado",title:"Mercado Libre Afiliados",reports:mercado.reports}];
  const paid = incomeSections.flatMap(section => section.reports).filter(report => report.receipt?.month === month);

  const expenses=[...cursor.reports,...chatgpt.reports,...facebook.reports,...google.reports,...supabase.reports,...cloud.reports].filter(r=>r.receipt?.month===month&&!r.isAdjustment);
  const bankView=mergeBankDocuments(bankFiles.documents,month);
  const bankRows=bankView.rows.map(r=>({...r,category:bankCategory(r)}));
  const accountantRows=bankRows.filter(r=>r.category==="accountant"&&r.amount<0);
  const pesoAmounts=expensePesos(expenses,[...bankRows,...nuView(nuFiles.rows,month).rows],month);
  const missingPesos=expenses.some(r=>pesoAmounts[reportKey(r)]==null);
  const claudeRows=bankRows.filter(r=>r.category==="anthropic"&&r.amount<0),cloudflareRows=bankRows.filter(r=>r.category==="cloudflare"&&r.amount<0),revenuecatRows=bankRows.filter(r=>r.category==="revenuecat"&&r.amount<0),elevenlabsRows=bankRows.filter(r=>r.category==="elevenlabs"&&r.amount<0);
  const bankExpenseRows=[...accountantRows,...claudeRows,...cloudflareRows,...revenuecatRows,...elevenlabsRows];
  const paidWithNu=expenses.filter(report=>(report.receipt?.cardLast4||report.cardLast4)==="0698"||report.kind==="google").reduce((sum,report)=>sum+(pesoAmounts[reportKey(report)]||0),0);
  const sectionTitles:Record<string,string>={cursor:"Cursor AI",chatgpt:"ChatGPT",google:"Google Ads",supabase:"Supabase",cloud:"Google Cloud"};
  // What Nu charged for the business: the amount paid on the card, not the invoice rounding.
  const nuCharges=expenses.filter(report=>(report.receipt?.cardLast4||report.cardLast4)==="0698").map(report=>({id:reportKey(report),date:(report.receipt?.date||report.documentDate||report.period).slice(0,10),title:sectionTitles[report.kind||""]||report.kind||"",amount:report.receipt?.source==="user"||report.receipt?.source==="bank"?report.receipt.amount:pesoAmounts[reportKey(report)]||report.totals.closing})).sort((a,b)=>a.date.localeCompare(b.date));
  const expenseTotal=expenses.reduce((sum,r)=>sum+(pesoAmounts[reportKey(r)]||0),0)+bankExpenseRows.reduce((sum,row)=>sum-row.amount,0);
  // Cursor and ChatGPT are no longer used: after their last month they leave "Sin pagos este mes". Past payments still show.
  const retiredAfter:Record<string,string>={"Cursor AI":"2026-10","ChatGPT":"2026-11"};
  const expenseSections=[{title:"Cursor AI",reports:cursor.reports},{title:"ChatGPT",reports:chatgpt.reports},{title:"Facebook Ads",reports:facebook.reports},{title:"Supabase",reports:supabase.reports},{title:"Google Cloud",reports:cloud.reports}].filter(section=>!(retiredAfter[section.title]&&month>retiredAfter[section.title]));
  const hasPayment=(title:string)=>expenseSections.some(section=>section.title===title&&section.reports.some(report=>report.receipt?.month===month));
  const allReports=[...play.reports,...apple.reports,...stripe.reports,...mercado.reports,...cursor.reports,...facebook.reports,...chatgpt.reports,...google.reports,...cloud.reports,...supabase.reports];
  const reconciliation=reconcileBank(bankView,allReports,month);
  const bankConfirmed=new Set(reconciliation.checks.filter(check=>check.row).map(check=>check.id));
  const depositDates=Object.fromEntries(reconciliation.checks.filter(check=>check.row&&["play","apple","stripe","mercado"].includes(check.kind)).map(check=>[check.id,check.row!.date]));
  const incomeTotal=paid.reduce((sum,report)=>sum+depositOf(report),0);
  const vatTotal=paid.some(report=>vatDue(report)==null)?null:paid.reduce((sum,report)=>sum+(vatDue(report)||0),0);
  const incomeChecks=reconciliation.checks.filter(check=>["play","apple","stripe","mercado"].includes(check.kind));
  const unidentified=reconciliation.rows.filter(row=>row.category==="other").length;
  // Deposits the bank names (Apple, Play, Stripe, Mercado Libre) that no uploaded report explains yet.
  const unfiledDeposits=reconciliation.rows.filter(row=>row.amount>0&&!row.check&&incomeSections.some(section=>section.kind===row.category));
  const hasReceipt=(row:BankRow)=>receiptFiles.receipts.some(receipt=>receipt.rowId===row.id);
  const pending=monthPending({
    bankMissing:bankView.missing,
    // Nu is needed only when a charge paid with it still lacks its amount in pesos.
    hasNu:nuFiles.rows.length>0||!expenses.some(report=>(report.receipt?.cardLast4||report.cardLast4)==="0698"&&pesoAmounts[reportKey(report)]==null),
    appleFiles:groupAppleFiles(apple.reports.filter(report=>report.receipt?.month===month).flatMap(report=>missingAppleFiles(report).map(file=>({file,period:monthName(report.period)})))),
    deposits:bankView.rows.length?incomeChecks.filter(check=>!check.row).map(check=>`${bankLabels[check.kind]} ${money(check.amount||0)}`):[],
    unfiled:unfiledDeposits.map(row=>`${bankLabels[row.category]} ${money(row.amount)}`),
    pesos:[...new Set(expenses.filter(report=>pesoAmounts[reportKey(report)]==null).map(report=>bankLabels[report.kind||""]||report.kind||""))],
    receipts:([["Claude",claudeRows],["Cloudflare",cloudflareRows],["RevenueCat",revenuecatRows],["ElevenLabs",elevenlabsRows]] as [string,BankRow[]][]).filter(([,rows])=>rows.some(row=>!hasReceipt(row))).map(([title])=>title),
    unidentified,
  });

  useEffect(() => {
    const selected = new URLSearchParams(location.search).get("mes");
    if (selected && /^\d{4}-(0[1-9]|1[0-2])$/.test(selected)) setMonth(selected);
  }, []);
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    fetch("/contadores/api?view=all", { cache: "no-store" }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo abrir el cierre.");
      if (cancelled) return;
      setPlay(data.play); setApple(data.apple); setStripe(data.stripe); setMercado(data.mercado); setCursor(data.cursor); setFacebook(data.facebook); setChatgpt(data.chatgpt); setGoogle(data.google); setSupabase(data.supabase); setCloud(data.cloud); setReady(true);
    }).catch(e => { if (!cancelled) setError(e.message); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled=false;setBankLoading(true);setBankFiles({documents:[],version:""});setNuFiles({rows:[],sources:[],version:""});setReceiptFiles({receipts:[],version:""});
    Promise.all([`/contadores/bank?month=${month}`,`/contadores/nu?month=${month}`,`/contadores/receipts?month=${month}`].map(url=>fetch(url).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error);return data;}))).then(([bank,nu,receipts])=>{if(!cancelled){setBankFiles(bank);setNuFiles(nu);setReceiptFiles(receipts);}}).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setBankLoading(false);});
    return ()=>{cancelled=true;};
  },[month]);

  function openMonth(value: string) {
    setMonth(value); setError("");
    const url = new URL(location.href);
    url.searchParams.set("mes", value);
    url.searchParams.delete("reporte");
    url.searchParams.delete("platform");
    history.replaceState(null, "", url);
  }
  async function reviewUpload(files:FileList|null) {
    const list=files?[...files]:[];
    if(!list.length||busy)return;
    setBusy(true);setError("");
    try {
      const labels=[];
      for(const file of list){
        if(tab==="banco"){if(file.size>3_000_000)throw new Error("Cada archivo debe pesar menos de 3 MB.");labels.push("Banamex");continue;}
        if(receiptCategories[uploadTarget.current]){if(file.size>2_000_000)throw new Error("El comprobante debe pesar menos de 2 MB.");labels.push(uploadTarget.current);continue;}
        if(file.size>2_000_000)throw new Error("Cada archivo debe pesar menos de 2 MB.");
        let report;
        if(/\.(pdf|zip)$/i.test(file.name)){const bytes=new Uint8Array(await file.arrayBuffer());let binary="";bytes.forEach(byte=>{binary+=String.fromCharCode(byte);});report={name:file.name,[/\.zip$/i.test(file.name)?"zip":"pdf"]:btoa(binary)};}
        else report={name:file.name,text:await file.text()};
        const data=await request("pdf",{action:"preview",month,report});
        if(!data.label.startsWith(uploadTarget.current))throw new Error(`${file.name} corresponde a ${data.label}. Súbelo en su apartado.`);
        labels.push(data.label);
      }
      setUploadReview({files:list,labels,month,bank:tab==="banco"});
    }catch(e){setError(e instanceof Error?e.message:"No se pudo revisar el archivo.");}
    finally{setBusy(false);if(input.current)input.current.value="";}
  }
  async function upload(files?: FileList | File[] | null) {
    const list = files ? [...files].sort((a, b) => Number(/PlayApps_|MexicoCommissionInvoice|\.txt$/i.test(a.name)) - Number(/PlayApps_|MexicoCommissionInvoice|\.txt$/i.test(b.name))) : [];
    if (!list.length || busy) return;
    setBusy(true); setError("");
    const versions: Record<string, string> = { play: play.version, apple: apple.version, stripe: stripe.version, mercado: mercado.version, cursor: cursor.version, facebook: facebook.version, chatgpt: chatgpt.version, google: google.version, supabase: supabase.version, cloud: cloud.version };
    try {
      if(tab === "banco") {
        if(bankLoading)throw new Error("Espera a que terminen de abrirse los archivos bancarios.");
        const files=[];
        for(const file of list){if(file.size>3_000_000)throw new Error("Cada archivo debe pesar menos de 3 MB.");const bytes=new Uint8Array(await file.arrayBuffer());let binary="";bytes.forEach(byte=>{binary+=String.fromCharCode(byte);});files.push({name:file.name,data:btoa(binary)});}
        const response=await fetch("/contadores/bank",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({month,version:bankFiles.version,files})});
        const data=await response.json();if(!response.ok)throw new Error(data.error);setBankFiles(data);return;
      }
      const category=receiptCategories[uploadTarget.current];
      if(category){
        let saved=receiptFiles;
        for(const file of list){
          const bytes=new Uint8Array(await file.arrayBuffer());let binary="";bytes.forEach(byte=>{binary+=String.fromCharCode(byte);});
          const response=await fetch("/contadores/receipts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({month,version:saved.version,category,file:{name:file.name,data:btoa(binary)}})});
          const data=await response.json();if(!response.ok)throw new Error(data.error);saved=data;setReceiptFiles(data);
        }
        return;
      }
      for (const file of list) {
        if (file.size > 2_000_000) throw new Error("El archivo debe pesar menos de 2 MB.");
        let platform: string, body: Record<string, unknown>;
        if (file.name.toLowerCase().endsWith(".zip")) {
          const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ""; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
          platform = "zip"; body = { action: "upload-report", month, report: { name: file.name, zip: btoa(binary) }, versions };
        } else if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
          const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ""; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
          platform = "pdf"; body = { action: "upload-report", month, report: { name: file.name, pdf: btoa(binary) }, versions };
        } else {
          const text = await file.text(), source = { name: file.name, text };
          if (text.includes("Customer Price") && text.includes("\tQuantity")) {
            const sales = appleSales(text, file.name); platform = "apple";
            body = { action: "attach-sales", period: sales.period, source, version: versions.apple };
          } else {
            const parsed = parseReport(text, file.name);
            platform = parsed.kind === "earnings" || !parsed.kind ? "play" : parsed.kind;
            body = { action: "upload-report", month, report: source, version: versions[platform] };
          }
        }
        let data;
        try { data = await request(platform, body); }
        catch (e) {
          if (!(e instanceof Error && "replaceRequired" in e && e.replaceRequired && confirm(`¿Reemplazar ${file.name}?`))) throw e;
          data = await request(platform, { ...body, replace: true });
        }
        platform = data.platform || platform; versions[platform] = data.version;
        if (platform === "apple") setApple(data); else if (platform === "stripe") setStripe(data); else if (platform === "mercado") setMercado(data);
        else if (platform === "cursor") { setCursor(data); setTab("gastos"); } else if (platform === "chatgpt") { setChatgpt(data); setTab("gastos"); }
        else if (platform === "cloud") { setCloud(data); setTab("gastos"); }
        else if (platform === "supabase") { setSupabase(data); setTab("gastos"); }
        else if (platform === "facebook") { setFacebook(data); setTab("gastos"); } else if (platform === "google") { setGoogle(data); setTab("gastos"); } else setPlay(data);
      }
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo cargar el archivo."); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  async function logout() {
    await fetch("/contadores/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
    location.assign("/contadores/login");
  }
  async function download(summary: Report) {
    let report = summary;
    try { report = (await request(platformOf(summary))).reports.find(item => reportKey(item) === reportKey(summary)) ?? summary; }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo descargar el archivo."); return; }
    const bytes = report.file ? Uint8Array.from(atob(report.file), char => char.charCodeAt(0)) : null;
    const type = bytes ? "application/pdf" : report.name.toLowerCase().endsWith(".xml") ? "application/xml" : "text/csv;charset=utf-8";
    const url = URL.createObjectURL(bytes ? new Blob([bytes], { type }) : new Blob([report.text], { type }));
    const existing = document.getElementById("statement-download");
    const a = existing instanceof HTMLAnchorElement ? existing : document.createElement("a");
    a.id = "statement-download";
    a.href = url;
    a.download = report.name;
    a.rel = "noopener";
    a.style.display = "none";
    if (!a.isConnected) {
      a.addEventListener("click", event => event.stopPropagation());
      document.body.appendChild(a);
    }
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return <AdminView.Provider value={role === "owner"}><PesoAmounts.Provider value={pesoAmounts}><DepositDates.Provider value={depositDates}><BankConfirmed.Provider value={bankConfirmed}><PlatformUpload.Provider value={{choose:title=>{uploadTarget.current=title;input.current?.click();},busy:busy||loading||bankLoading,loaded:new Set(([ ["Google Play",play.reports],["App Store",apple.reports],["Stripe",stripe.reports],["Mercado Libre Afiliados",mercado.reports],["Cursor AI",cursor.reports],["ChatGPT",chatgpt.reports],["Facebook Ads",facebook.reports],["Google Ads",google.reports],["Supabase",supabase.reports],["Google Cloud",cloud.reports] ] as [string,Report[]][]).filter(([,reports])=>reports.some(r=>r.receipt?.month===month)).map(([title])=>title).concat(Object.entries(receiptCategories).filter(([,category])=>receiptFiles.receipts.some(receipt=>receipt.category===category)).map(([title])=>title)))}}><div className={styles.portal}><main className={styles.main}>
    <header className={styles.header}>
      <a href="/contadores" className={styles.brand}><Image src="/og-icon.png" alt="" width={44} height={44} className={styles.appIcon} priority/><span>Órale AI<small>Contabilidad</small></span></a>
      <div className={styles.tools}>
        <MonthPicker month={month} disabled={busy} onChange={openMonth}/>
        <button type="button" onClick={logout}><LogOut/>Salir</button>
      </div>
    </header>
    {local && <p className={styles.preview}>Prueba local. Este enlace todavía no se puede abrir desde otra computadora.</p>}
    {error && <div className={styles.error} role="alert"><AlertCircle/>{error}</div>}
    <div className={styles.tabs} role="tablist" aria-label="Sección">
      <button type="button" role="tab" aria-selected={tab === "ingresos"} onClick={() => setTab("ingresos")}>Ingresos</button>
      <button type="button" role="tab" aria-selected={tab === "gastos"} onClick={() => setTab("gastos")}>Gastos</button>
      <button type="button" role="tab" aria-selected={tab === "banco"} onClick={() => setTab("banco")}>Estado de cuenta</button>
    </div>
    <h1>{periodName(month)}</h1>
    {loading && <div role="status" className={styles.empty}>Cargando</div>}
    {ready && !bankLoading && pending.length > 0 && <p className={styles.fileStatus}>Falta: {pending.map(item => item.text).join(" · ")}.</p>}
    {ready && tab === "ingresos" && <>
      {paid.length > 0 && <div className={styles.totals}>
        <div><span>{paid.some(unconfirmedPlay) ? "Total neto" : "Total depositado"}</span><strong>{money(incomeTotal)}</strong></div>
        <div><span>IVA estimado</span><strong>{vatTotal == null ? "Pendiente" : money(vatTotal)}</strong></div>
      </div>}
      {incomeSections.map(section=><Platform key={section.title} title={section.title} reports={section.reports} month={month} onDownload={download} unfiled={unfiledDeposits.filter(row=>row.category===section.kind)}/>)}
      <NoPayments heading="Sin depósitos este mes" titles={incomeSections.filter(section=>!section.reports.some(report=>report.receipt?.month===month)&&!unfiledDeposits.some(row=>row.category===section.kind)).map(section=>section.title)}/>
    </>}
    {ready && tab === "gastos" && <>
      {(expenses.length>0||bankExpenseRows.length>0)&&<div className={styles.totals}><div><span>Total de gastos{missingPesos&&<small>Faltan cargos en pesos</small>}</span><strong>{bankLoading?"Cargando…":`${money(expenseTotal)} MXN`}</strong></div></div>}
      <FacebookExpenses reports={facebook.reports} month={month} onDownload={download}/>
      <ExpenseSection title="ChatGPT" reports={chatgpt.reports} month={month} onDownload={download} file="PDF"/>
      <BankExpenses title="Claude" rows={claudeRows} loading={bankLoading} receipts={receiptFiles.receipts} month={month} foreign/>
      <ExpenseSection title="Cursor AI" reports={cursor.reports} month={month} onDownload={download} file="PDF" fallback="6271" dollars/>
      <ExpenseSection title="Supabase" reports={supabase.reports} month={month} onDownload={download} file="PDF" dollars/>
      <BankExpenses title="Cloudflare" rows={cloudflareRows} loading={bankLoading} receipts={receiptFiles.receipts} month={month} foreign/>
      <ExpenseSection title="Google Cloud" reports={cloud.reports} month={month} onDownload={download} file="XML"/>
      <BankExpenses title="RevenueCat" rows={revenuecatRows} loading={bankLoading} receipts={receiptFiles.receipts} month={month} foreign/>
      <BankExpenses title="ElevenLabs" rows={elevenlabsRows} loading={bankLoading} receipts={receiptFiles.receipts} month={month} foreign/>
      <ExpenseSection title="Google Ads" reports={google.reports} month={month} onDownload={download} file="XML" fallback="0698"/>
      <BankExpenses title="Contabilidad" rows={accountantRows} loading={bankLoading} receipts={receiptFiles.receipts} month={month} missing="—" note="La factura de estos honorarios la tienen los contadores."/>
      <NoPayments titles={expenseSections.map(section=>section.title).filter(title=>!hasPayment(title))}/>
    </>}
    {role==="owner"&&tab==="banco"&&bankAccount==="negocio"&&<div className={styles.downloadActions}><UploadButton title="Banamex"/></div>}
    {ready && tab === "banco" && <BankStatement onAccountChange={setBankAccount} documents={bankFiles.documents} nu={nuFiles} reports={allReports} month={month} loading={bankLoading} expenses={expenseTotal} paidWithNu={paidWithNu} nuCharges={nuCharges}/>}
    {uploadReview&&<div className={styles.uploadBackdrop}><section className={styles.uploadReview} role="dialog" aria-modal="true" aria-labelledby="upload-review-title"><h2 id="upload-review-title">Revisar archivos</h2><p>Se guardarán en <strong>{periodName(uploadReview.month)}</strong>.</p><ul>{uploadReview.files.map((file,i)=><li key={i}><strong>{uploadReview.labels[i]}</strong><small>{file.name}</small></li>)}</ul><div><button type="button" onClick={()=>setUploadReview(null)}>Cancelar</button><button type="button" className={styles.primary} onClick={()=>{const review=uploadReview;setUploadReview(null);upload(review.files);}}>Guardar archivos</button></div></section></div>}
    <input ref={input} hidden type="file" multiple accept={tab === "banco" ? ".xlsx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : ".zip,application/zip,.csv,.txt,.pdf,.xml,text/csv,text/plain,application/pdf,application/xml,text/xml"} onChange={e => reviewUpload(e.target.files)}/>
  </main></div></PlatformUpload.Provider></BankConfirmed.Provider></DepositDates.Provider></PesoAmounts.Provider></AdminView.Provider>;
}
