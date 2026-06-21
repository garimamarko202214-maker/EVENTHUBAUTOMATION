// utils/date.ts
// Pure date helpers. No Playwright dependency.

const pad2 = (n: number): string => (n < 10 ? `0${n}` : String(n));

/** Format a Date using a simple YYYY-MM-DD / HH:mm:ss token set. */
export function formatDate(d: Date, fmt: string): string {
  const Y = d.getFullYear();
  const M = pad2(d.getMonth() + 1);
  const D = pad2(d.getDate());
  const h = pad2(d.getHours());
  const m = pad2(d.getMinutes());
  const s = pad2(d.getSeconds());
  return fmt
    .replace('YYYY', String(Y))
    .replace('MM', M)
    .replace('DD', D)
    .replace('HH', h)
    .replace('mm', m)
    .replace('ss', s);
}

/** Parse an ISO-like date string. Accepts YYYY-MM-DD and full ISO 8601. */
export function parseDate(s: string): Date {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`utils/date: cannot parse "${s}" as a Date`);
  }
  return d;
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export function toIsoDate(d: Date): string {
  return formatDate(d, 'YYYY-MM-DD');
}

export function toIsoDateTime(d: Date): string {
  return `${formatDate(d, 'YYYY-MM-DD')}T${formatDate(d, 'HH:mm:ss')}`;
}
