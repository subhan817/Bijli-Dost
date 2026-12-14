// Keep in sync with server/src/utils/billOrder.js
import type { BillRecord } from '@/types/bill';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Sortable month number for text like "November 2026", "NOV-26" or "11/2026"; null if unreadable. */
export function parseBillingMonth(text: string): number | null {
  const value = String(text || '').toLowerCase();
  const named = value.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[^a-z0-9]*(\d{4}|\d{2})\b/
  );
  if (named) {
    const year = Number(named[2]) + (named[2].length === 2 ? 2000 : 0);
    return year * 12 + MONTHS.indexOf(named[1]);
  }
  const numeric = value.match(/^\s*(0?[1-9]|1[0-2])[/-](\d{4})\s*$/);
  return numeric ? Number(numeric[2]) * 12 + Number(numeric[1]) - 1 : null;
}

/** Billing month of a bill, falling back to its upload month when unreadable. */
export function getBillMonth(bill: BillRecord): number {
  const parsed = parseBillingMonth(bill.billingMonth);
  if (parsed !== null) return parsed;
  const created = new Date(bill.createdAt);
  return created.getUTCFullYear() * 12 + created.getUTCMonth();
}

/** Newest billing month first; the latest upload wins within the same month. */
export function sortBills(bills: BillRecord[]): BillRecord[] {
  return [...bills].sort(
    (a, b) =>
      getBillMonth(b) - getBillMonth(a) ||
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/** The most recent bill from an earlier month than the given one. */
export function findPreviousBill(bills: BillRecord[], bill: BillRecord): BillRecord | null {
  const month = getBillMonth(bill);
  return sortBills(bills).find((b) => getBillMonth(b) < month) || null;
}
