import { describe, it, expect } from 'vitest';
import { matchInvoice, PurchaseOrder, GoodsReceipt, Invoice } from './matcher';

const basePO: PurchaseOrder = { poNumber: 'PO-1001', vendor: 'NordicAlu GmbH', quantity: 100, unitPrice: 50, currency: 'EUR' };
const baseGR: GoodsReceipt = { grNumber: 'GR-2001', poNumber: 'PO-1001', receivedQuantity: 100 };

describe('Deterministic 3-Way Invoice Matching Engine', () => {
  it('approves an exact PO-GR-Invoice match', () => {
    const inv: Invoice = { invoiceNumber: 'INV-1', poNumber: 'PO-1001', grNumber: 'GR-2001', billedQuantity: 100, unitPrice: 50, currency: 'EUR' };
    const res = matchInvoice(basePO, baseGR, inv);
    expect(res.status).toBe('MATCHED');
    expect(res.autoApprovable).toBe(true);
    expect(res.varianceAmount).toBe(0);
  });
  it('flags MISSING_GR when goods receipt is null', () => {
    const inv: Invoice = { invoiceNumber: 'INV-2', poNumber: 'PO-1001', billedQuantity: 100, unitPrice: 50, currency: 'EUR' };
    const res = matchInvoice(basePO, null, inv);
    expect(res.status).toBe('MISSING_GR');
    expect(res.autoApprovable).toBe(false);
  });
  it('flags QTY_MISMATCH when billed quantity differs from received quantity', () => {
    const inv: Invoice = { invoiceNumber: 'INV-3', poNumber: 'PO-1001', grNumber: 'GR-2001', billedQuantity: 110, unitPrice: 50, currency: 'EUR' };
    const res = matchInvoice(basePO, baseGR, inv);
    expect(res.status).toBe('QTY_MISMATCH');
    expect(res.autoApprovable).toBe(false);
  });
  it('flags PRICE_VARIANCE when unit price exceeds 2% tolerance', () => {
    const inv: Invoice = { invoiceNumber: 'INV-4', poNumber: 'PO-1001', grNumber: 'GR-2001', billedQuantity: 100, unitPrice: 55, currency: 'EUR' };
    const res = matchInvoice(basePO, baseGR, inv, 0.02);
    expect(res.status).toBe('PRICE_VARIANCE');
    expect(res.varianceAmount).toBe(500);
    expect(res.autoApprovable).toBe(false);
  });
  it('flags CURRENCY_MISMATCH when PO and invoice currencies differ', () => {
    const inv: Invoice = { invoiceNumber: 'INV-5', poNumber: 'PO-1001', grNumber: 'GR-2001', billedQuantity: 100, unitPrice: 50, currency: 'USD' };
    const res = matchInvoice(basePO, baseGR, inv);
    expect(res.status).toBe('CURRENCY_MISMATCH');
    expect(res.autoApprovable).toBe(false);
  });
});
