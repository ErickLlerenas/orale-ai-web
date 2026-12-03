import test from 'node:test';
import assert from 'node:assert/strict';
import { groupAppleFiles, monthPending } from '../lib/accounting/month-review.mjs';
test('lists only what is missing, in plain words',()=>{
 assert.deepEqual(monthPending({}),[]);
 const pending=monthPending({hasNu:false,receipts:['Claude','Cloudflare'],accountant:true,appleFiles:groupAppleFiles([{file:'factura de comisión (Mexico.pdf)',period:'septiembre'},{file:'factura de comisión (Mexico.pdf)',period:'agosto'}])}).map(item=>item.text);
 assert.deepEqual(pending,['Movimientos de Nu','Comprobantes de Claude y Cloudflare','Comprobante de honorarios','Factura de comisión de Apple (septiembre y agosto)']);
 assert.deepEqual(monthPending({unfiled:['App Store $20,367.24']}).map(item=>item.text),['Archivo del depósito de App Store $20,367.24']);
 assert.deepEqual(monthPending({unfiled:['App Store $1.00','Stripe $2.00']}).map(item=>item.text),['Archivos de los depósitos de App Store $1.00 y Stripe $2.00']);
 assert.deepEqual(monthPending({bankMissing:['PDF del corte'],unidentified:1,receipts:['Claude']}).map(item=>item.text),['Banamex: PDF del corte','1 movimiento de Banamex sin identificar','Comprobante de Claude']);
});
