import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPKR(amount: number | null | undefined): string {
  if (typeof amount !== 'number') return 'Not detected';
  return `Rs. ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatKwh(units: number | null | undefined, decimals = 0): string {
  if (typeof units !== 'number') return 'Not detected';
  return `${units.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} kWh`;
}

export interface Change {
  diff: number;
  pct: string;
}

/** Change between two values, or null when there is nothing real to compare. */
export function getChange(
  current: number | null | undefined,
  previous: number | null | undefined
): Change | null {
  if (typeof current !== 'number' || typeof previous !== 'number' || previous <= 0) return null;
  const diff = current - previous;
  const pct = ((diff / previous) * 100).toFixed(1);
  return { diff, pct: diff >= 0 ? `+${pct}%` : `${pct}%` };
}

/** Whole days until a due date like "15 December 2026", or null if it can't be read safely. */
export function getDaysUntil(dueDate: string | undefined): number | null {
  // Numeric dates such as 05/12/2026 are ambiguous, so require a month name
  if (!dueDate || !/[a-z]{3}/i.test(dueDate)) return null;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}
