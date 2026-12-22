import { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { formatEUR } from '../../lib/formatters';
import { matchInvoice, type PurchaseOrder, type GoodsReceipt, type Invoice } from '../../../../../packages/invoice-matching/matcher';

type InvStatus = 'Exception' | 'Approved' | 'On Hold';
interface InvoiceRecord { po: PurchaseOrder; gr: GoodsReceipt | null; inv: Invoice; status: InvStatus; }

const RAW_RECORDS: Omit<InvoiceRecord, 'status'>[] = [
  { po: { poNumber: 'PO-8821', vendor: 'Alpine Textiles AG', quantity: 100, unitPrice: 139.5, currency: 'EUR' }, gr: { grNumber: 'GR-4401', poNumber: 'PO-8821', receivedQuantity: 100 }, inv: { invoiceNumber: 'INV-2026-1042', poNumber: 'PO-8821', grNumber: 'GR-4401', billedQuantity: 100, unitPrice: 148.5, currency: 'EUR' } },
  { po: { poNumber: 'PO-8830', vendor: 'Nordic Aluminum GmbH', quantity: 320, unitPrice: 23, currency: 'EUR' }, gr: { grNumber: 'GR-4410', poNumber: 'PO-8830', receivedQuantity: 320 }, inv: { invoiceNumber: 'INV-2026-1045', poNumber: 'PO-8830', grNumber: 'GR-4410', billedQuantity: 400, unitPrice: 23, currency: 'EUR' } },
  { po: { poNumber: 'PO-8844', vendor: 'Rhein Packaging GmbH', quantity: 50, unitPrice: 63, currency: 'EUR' }, gr: null, inv: { invoiceNumber: 'INV-2026-1049', poNumber: 'PO-8844', billedQuantity: 50, unitPrice: 63, currency: 'EUR' } },
  { po: { poNumber: 'PO-8852', vendor: 'Vetro Motors s.r.l.', quantity: 80, unitPrice: 80, currency: 'EUR' }, gr: { grNumber: 'GR-4425', poNumber: 'PO-8852', receivedQuantity: 80 }, inv: { invoiceNumber: 'INV-2026-1051', poNumber: 'PO-8852', grNumber: 'GR-4425', billedQuantity: 80, unitPrice: 80, currency: 'USD' } },
];

export function InvoicesPage() {
  const [items, setItems] = useState<InvoiceRecord[]>(() => RAW_RECORDS.map((r) => ({ ...r, status: matchInvoice(r.po, r.gr, r.inv).autoApprovable ? 'Approved' : 'Exception' })));
  const updateStatus = (id: string, status: InvStatus) => setItems((prev) => prev.map((it) => (it.inv.invoiceNumber === id ? { ...it, status } : it)));
  const openCount = items.filter((i) => i.status === 'Exception').length;
  return (
    <div className='space-y-6'>
      <section className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <div className='bg-surface border border-border rounded-md p-4'><p className='text-xs font-medium text-ink-muted uppercase'>Open Exceptions</p><p className='mt-2 text-2xl font-semibold text-ink-primary numeric'>{openCount}</p><p className='mt-1 text-xs text-ink-secondary'>Pending human review</p></div>
        <div className='bg-surface border border-border rounded-md p-4'><p className='text-xs font-medium text-ink-muted uppercase'>Approved Overrides</p><p className='mt-2 text-2xl font-semibold text-emerald-700 numeric'>{items.filter((i) => i.status === 'Approved').length}</p><p className='mt-1 text-xs text-ink-secondary'>Released to payment</p></div>
        <div className='bg-surface border border-border rounded-md p-4'><p className='text-xs font-medium text-ink-muted uppercase'>On Hold / Escalated</p><p className='mt-2 text-2xl font-semibold text-amber-700 numeric'>{items.filter((i) => i.status === 'On Hold').length}</p><p className='mt-1 text-xs text-ink-secondary'>Awaiting supplier response</p></div>
      </section>
      <section className='bg-surface border border-border rounded-md overflow-hidden'>
        <div className='px-5 py-3.5 border-b border-border flex items-center justify-between'><div><h2 className='text-sm font-semibold text-ink-primary'>3-Way Matching Queue</h2><p className='text-xs text-ink-muted'>Live deterministic PO vs Goods Receipt vs Invoice checks via packages/invoice-matching/matcher.ts.</p></div><Badge variant='neutral'>Engine Connected</Badge></div>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm text-left'>
            <thead className='bg-surface-muted border-b border-border text-xs text-ink-muted uppercase'><tr><th className='px-5 py-2.5'>Invoice / Refs</th><th className='px-5 py-2.5'>Supplier</th><th className='px-5 py-2.5 text-right'>PO Amount</th><th className='px-5 py-2.5 text-right'>Inv Amount</th><th className='px-5 py-2.5'>Detected Issue (Engine)</th><th className='px-5 py-2.5'>Status</th><th className='px-5 py-2.5 text-right'>Action</th></tr></thead>
            <tbody className='divide-y divide-border'>
              {items.map((item) => {
                const result = matchInvoice(item.po, item.gr, item.inv);
                const poAmt = item.po.quantity * item.po.unitPrice;
                const invAmt = item.inv.billedQuantity * item.inv.unitPrice;
                return (
                  <tr key={item.inv.invoiceNumber} className='hover:bg-surface-muted'>
                    <td className='px-5 py-3'><div className='font-mono text-xs font-medium text-ink-primary'>{item.inv.invoiceNumber}</div><div className='text-xs text-ink-muted'>{item.po.poNumber} · {item.gr ? item.gr.grNumber : 'No GR'}</div></td>
                    <td className='px-5 py-3 font-medium text-ink-primary'>{item.po.vendor}</td>
                    <td className='px-5 py-3 text-right numeric text-ink-secondary'>{formatEUR(poAmt)}</td>
                    <td className='px-5 py-3 text-right numeric font-medium text-ink-primary'>{formatEUR(invAmt)}</td>
                    <td className='px-5 py-3 text-xs text-ink-secondary'><span className='font-mono font-semibold text-ink-primary'>{result.status}</span>: {result.reasons[0]}</td>
                    <td className='px-5 py-3'><Badge variant={item.status === 'Approved' ? 'success' : item.status === 'On Hold' ? 'warning' : 'danger'}>{item.status}</Badge></td>
                    <td className='px-5 py-3 text-right space-x-2 whitespace-nowrap'>
                      <button onClick={() => updateStatus(item.inv.invoiceNumber, 'Approved')} className='px-2.5 py-1 text-xs font-medium rounded border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer'>Approve</button>
                      <button onClick={() => updateStatus(item.inv.invoiceNumber, 'On Hold')} className='px-2.5 py-1 text-xs font-medium rounded border border-border bg-surface text-ink-secondary hover:bg-surface-muted cursor-pointer'>Hold</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
