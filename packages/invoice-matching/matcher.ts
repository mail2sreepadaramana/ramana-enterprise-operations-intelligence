export interface PurchaseOrder { poNumber: string; vendor: string; quantity: number; unitPrice: number; currency: string; }
export interface GoodsReceipt { grNumber: string; poNumber: string; receivedQuantity: number; }
export interface Invoice { invoiceNumber: string; poNumber: string; grNumber?: string; billedQuantity: number; unitPrice: number; currency: string; }
export interface MatchResult { status: 'MATCHED' | 'PRICE_VARIANCE' | 'QTY_MISMATCH' | 'MISSING_GR' | 'CURRENCY_MISMATCH'; reasons: string[]; varianceAmount: number; autoApprovable: boolean; }

export function matchInvoice(po: PurchaseOrder, gr: GoodsReceipt | null, inv: Invoice, tolerancePct = 0.02): MatchResult {
  const reasons: string[] = [];
  if (!gr) return { status: 'MISSING_GR', reasons: ['Goods Receipt (GR) is missing for this Purchase Order.'], varianceAmount: inv.billedQuantity * inv.unitPrice, autoApprovable: false };
  if (po.currency !== inv.currency) return { status: 'CURRENCY_MISMATCH', reasons: [`Currency mismatch: PO is ${po.currency}, Invoice is ${inv.currency}.`], varianceAmount: 0, autoApprovable: false };
  const poTotal = po.quantity * po.unitPrice;
  const invTotal = inv.billedQuantity * inv.unitPrice;
  const varianceAmount = Number((invTotal - poTotal).toFixed(2));
  if (inv.billedQuantity !== gr.receivedQuantity) {
    reasons.push(`Quantity mismatch: Billed ${inv.billedQuantity} vs. Received ${gr.receivedQuantity}.`);
    return { status: 'QTY_MISMATCH', reasons, varianceAmount, autoApprovable: false };
  }
  const maxAllowedDiff = Math.abs(po.unitPrice * tolerancePct);
  if (Math.abs(inv.unitPrice - po.unitPrice) > maxAllowedDiff) {
    reasons.push(`Price variance exceeds ${(tolerancePct * 100).toFixed(1)}% tolerance: PO ${po.unitPrice} vs. Invoice ${inv.unitPrice}.`);
    return { status: 'PRICE_VARIANCE', reasons, varianceAmount, autoApprovable: false };
  }
  return { status: 'MATCHED', reasons: ['Exact 3-way match within policy tolerance.'], varianceAmount, autoApprovable: true };
}
