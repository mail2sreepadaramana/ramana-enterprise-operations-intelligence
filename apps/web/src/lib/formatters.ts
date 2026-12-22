const eurFormatter = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const percentFormatter = new Intl.NumberFormat('de-DE', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
export function formatEUR(amount: number): string { return eurFormatter.format(amount); }
export function formatPercent(ratio: number): string { return percentFormatter.format(ratio); }
export function formatHours(hours: number): string { return `${hours.toFixed(1)}h`; }

