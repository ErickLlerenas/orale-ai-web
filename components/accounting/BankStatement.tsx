"use client";
import { useEffect, useState } from 'react';
import { Check, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { money, type Report } from '@/lib/accounting/ledger.mjs';
import { bankLabels, bankDepositTotals, mergeBankDocuments, reconcileBank, type BankDocument } from '@/lib/accounting/bank-ledger.mjs';
import { nuView, nuLabels, type NuReview } from '@/lib/accounting/nu-ledger.mjs';
import styles from './accounting.module.css';
const date=(value:string)=>new Date(`${value}T12:00:00`).toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'});
const day=(value:string)=>new Date(`${value}T12:00:00`).toLocaleDateString('es-MX',{day:'numeric',month:'short'});
const nextDay=(value:string)=>{const d=new Date(`${value}T12:00:00`);d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
// Bank originals are grouped the way Banamex offers them: the statement's period and what came after the cut.
// A cut's own Excel is not offered: the PDF already has those movements, with more detail.
function bankFileGroups(documents:BankDocument[]) {
  const statements=documents.filter(d=>d.type==='pdf').sort((a,b)=>a.to.localeCompare(b.to));
  const sheets=documents.filter(d=>d.type==='xlsx').sort((a,b)=>a.from.localeCompare(b.from));
  const inside=(sheet:BankDocument,statement:BankDocument)=>sheet.from>=statement.from&&sheet.from<=statement.to;
  const rest=sheets.filter(sheet=>!statements.some(statement=>inside(sheet,statement)));
  const banamexNames=statements.length===1&&rest.length>0;
  const groups=statements.map(statement=>({key:statement.id,title:banamexNames?'Periodo anterior':`Corte del ${day(statement.to)}`,range:`${day(statement.from)} – ${date(statement.to)}`,files:[statement]}));
  const last=statements.at(-1);
  if(rest.length)groups.push({key:'after',title:banamexNames?'Periodo actual':'Movimientos',range:last?`Desde el ${date(nextDay(last.to))}`:`${day(rest[0].from)} – ${date(rest.reduce((to,sheet)=>sheet.to>to?sheet.to:to,rest[0].to))}`,files:rest});
  return groups;
}
// One card per file: with a single PDF and a single Excel there is nothing left to nest.
function BankFiles({documents,month}:{documents:BankDocument[];month:string}) {
  const groups=bankFileGroups(documents);
  const cut=groups.length===2&&groups[0].title==='Periodo anterior'?documents.find(d=>d.type==='pdf')?.to:undefined;
  return <>
    {cut&&<p className={styles.bankNote}>Banamex corta cada día {Number(cut.slice(8))}. Lo que pasó después del corte va en Movimientos.</p>}
    <div className={styles.bankFiles}>{groups.flatMap(group=>{const several=group.files.filter(file=>file.type==='xlsx').length>1;return group.files.map(file=>
      <a key={file.id} className={styles.bankFile} title={file.name} href={`/contadores/bank?month=${month}&source=${file.id}`}>
        {file.type==='pdf'?<FileText/>:<FileSpreadsheet/>}
        <span>{file.type==='pdf'?'Estado de cuenta':'Movimientos'}
          <small>{group.title} · {several?`${day(file.from)} – ${date(file.to)}`:group.range}</small></span>
        <Download/>
      </a>);})}</div>
  </>;
}
export default function BankStatement({documents,nu,reports,month,loading,onAccountChange,expenses,paidWithNu,nuCharges}:{nuCharges:{id:string;date:string;title:string;amount:number}[];expenses:number;paidWithNu:number;onAccountChange:(account:"negocio"|"personal")=>void;documents:BankDocument[];nu:NuReview;reports:Report[];month:string;loading:boolean}) {
  const [account,setAccount]=useState<'negocio'|'personal'>('negocio');
  const personal=nuView(nu.rows,month,reports);
  // The personal Nu card only shows up in a month where it paid something for the business or has movements loaded.
  const hasNu=nuCharges.length>0||personal.rows.length>0;
  useEffect(()=>{if(!hasNu&&account==='personal'){setAccount('negocio');onAccountChange('negocio');}},[hasNu,account,onAccountChange]);
  const view=mergeBankDocuments(documents,month);
  const reconciliation=reconcileBank(view,reports,month);
  const rows=account==='negocio'?[...reconciliation.rows].reverse():[];
  const card=documents.find(d=>d.cardLast4)?.cardLast4;
  const taxes=rows.reduce((sum,row)=>row.category==='tax'&&row.amount<0?sum-row.amount:sum,0);
  return <>
    <div className={`${styles.bankChooser} ${hasNu?'':styles.bankChooserSingle}`} role="tablist" aria-label="Cuenta bancaria">
      <button type="button" role="tab" aria-selected={account==='negocio'} onClick={()=>{setAccount('negocio');onAccountChange('negocio');}} className={styles.bankBusinessTab}>Negocio <small>Banamex{card?` ····${card}`:''}</small></button>
      {hasNu&&<button type="button" role="tab" aria-selected={account==='personal'} onClick={()=>{setAccount('personal');onAccountChange('personal');}} className={styles.bankPersonalTab}>Personal <small>Nu ····0698</small></button>}
    </div>
    {account==='negocio' && !loading && view.missing.length>0 && <p className={styles.fileStatus}>Falta: {view.missing.join(' y ')}.</p>}
    {account==='personal' && !loading && <>{personal.rows.length===0?(nuCharges.length===0?<p className={styles.empty}>Sin movimientos cargados.</p>:<div className={`${styles.bankTableWrap} ${styles.bankBusiness}`}><table className={`${styles.bankTable} ${styles.bankRawTable}`}>
      <thead><tr><th>Fecha</th><th>Descripción</th><th>Abonos</th><th>Cargos</th></tr></thead>
      <tbody>{nuCharges.map(charge=><tr key={charge.id}><td>{date(charge.date)}</td><td><div>{charge.title}</div><span className={styles.bankChip}>Gasto del negocio</span></td><td>—</td><td><span className={styles.bankOut}>−{money(charge.amount)}</span></td></tr>)}
      <tr><td>—</td><td><div>Movimientos personales</div><span className={styles.bankChip}>No se muestran</span></td><td>***</td><td>***</td></tr></tbody>
      <tfoot><tr><th colSpan={2}>Cargos del negocio</th><td>—</td><td><span className={styles.bankOut}>{money(nuCharges.reduce((sum,charge)=>sum+charge.amount,0))}</span></td></tr></tfoot>
      </table></div>):<><div className={`${styles.bankTableWrap} ${styles.bankBusiness}`}><table className={`${styles.bankTable} ${styles.bankRawTable}`}>
      <thead><tr><th>Fecha</th><th>Descripción</th><th>Abonos</th><th>Cargos</th></tr></thead>
      <tbody>{personal.rows.map(row=><tr key={row.id} className={row.status==='cancelled'?styles.bankCancelled:undefined}>
        <td title={row.postedDate && row.date!==row.postedDate?`Fecha en la app: ${date(row.date)}`:undefined}>{date(row.postedDate||row.date)}</td>
        <td><div>{row.description}</div>{row.category!=='other' && <span className={styles.bankChip} title={row.matched?'El total de la plataforma coincide con los comprobantes del mes':undefined}>{nuLabels[row.category]}{row.matched&&<Check aria-label="Total confirmado con los comprobantes del mes"/>}</span>}
        {row.status!=='posted'&&<span className={styles.bankChip}>{row.status==='pending'?'Por procesar':'Cancelado'}</span>}</td>
        <td>{row.amount>0?<span className={styles.bankTransfer}>+{money(row.amount)}</span>:'—'}</td>
        <td>{row.amount<0?<span className={row.category==='transfer'?styles.bankTransfer:styles.bankOut}>−{money(-row.amount)}</span>:'—'}</td>
      </tr>)}</tbody>
      <tfoot><tr><th colSpan={2}>Total confirmado</th><td><span className={styles.bankTransfer}>{money(personal.payments)}</span><small className={styles.bankTotalDetail}>Pagos a la tarjeta</small></td><td><span className={styles.bankOut}>{money(personal.charges)}</span><small className={styles.bankTotalDetail}>Personales y de la app</small></td></tr>
      {personal.pending>0&&<tr><th colSpan={2}>Por procesar</th><td>—</td><td><span className={styles.bankOut}>{money(personal.pending)}</span></td></tr>}</tfoot>
      </table></div><details className={styles.bankSources}><summary>Capturas y estado de cuenta · {nu.sources.length}</summary><div className={styles.bankOriginals}>{nu.sources.map(source=><a className={styles.csv} key={source.id} href={`/contadores/nu?month=${month}&source=${source.id}`}><Download/>{source.name}</a>)}</div></details></>}</>}
    {account==='negocio' && (loading?<p className={styles.empty}>Cargando…</p>:rows.length===0?<p className={styles.empty}>Sin movimientos cargados.</p>:<>
      <BankFiles documents={documents} month={month}/>
      <div className={styles.totals}>
        <div><span>Ingresos</span><strong>{money(bankDepositTotals(rows).platforms)}</strong></div>
        <div><span>Gastos{paidWithNu>0&&<small>Incluye {money(paidWithNu)} pagados con Nu</small>}</span><strong>{money(expenses)}</strong></div>
        {taxes>0&&<div><span>Impuestos</span><strong>{money(taxes)}</strong></div>}
      </div>
      <div className={`${styles.bankTableWrap} ${styles.bankBusiness}`}>
        <table className={`${styles.bankTable} ${styles.bankRawTable}`}>
          <thead><tr><th>Fecha</th><th>Descripción</th><th>Depósitos</th><th>Retiros</th><th>Saldo</th></tr></thead>
          <tbody>{rows.map(row=><tr key={row.id}>
            <td>{date(row.date)}</td>
            <td>
              <div>{row.spreadsheetDescription||row.description.replace(/\b\d{8,}\b/g,n=>`····${n.slice(-4)}`)}</div>
              {row.category!=='other' && <span className={styles.bankChip} title={row.check?'Confirmado con el archivo del mes':'Identificado por la descripción del banco'}>
                {bankLabels[row.category]}
                {row.check && <Check aria-label="Confirmado con el archivo del mes"/>}
              </span>}
            </td>
            <td>{row.amount>0?<span className={row.category==='transfer'?styles.bankTransfer:styles.bankIn}>+{money(row.amount)}</span>:'—'}</td>
            <td>{row.amount<0?<span className={row.category==='transfer'?styles.bankTransfer:styles.bankOut}>−{money(-row.amount)}</span>:'—'}</td>
            <td>{row.balance===null?'—':money(row.balance)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </>)}
  </>;
}
