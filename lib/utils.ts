// ─────────────────────────────────────────────────────────────────────────────
// Pure utility helpers — no domain logic, no imports from other lib files
// ─────────────────────────────────────────────────────────────────────────────

/** "05:30" → 330 minutes */
export function parseTimeToMinutes(hhmm: string): number {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** 330 minutes → "5h 30m" */
export function minutesToDisplay(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** 330 minutes → 5.5 (decimal hours) */
export function minutesToHours(minutes: number): number {
  return minutes / 60;
}

/** 330 minutes → "05:30" */
export function minutesToHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Always round down — used for sales/policies/commissions */
export function floorNum(n: number): number {
  return Math.floor(n);
}

/** YYYY-MM-DD for today in local time */
export function todayString(): string {
  const d = new Date();
  return localDateString(d);
}

/** Date → YYYY-MM-DD in local time */
export function localDateString(d: Date): string {
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${mo}-${da}`;
}

/** YYYY-MM-DD → Date (local midnight, avoids UTC offset issues) */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Returns true for Monday–Friday */
export function isWeekday(d: Date): boolean {
  const day = d.getDay();
  return day !== 0 && day !== 6;
}

/** Count Mon–Fri days in a given year/month (0-indexed month) */
export function getWorkdaysInMonth(year: number, month: number): number {
  const d = new Date(year, month, 1);
  let count = 0;
  while (d.getMonth() === month) {
    if (isWeekday(d)) count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}

/** Format percent: 0.182 → "18.2%" */
export function formatPct(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

/** Format currency: 4821 → "$4,821" */
export function formatCurrency(n: number): string {
  return `$${Math.floor(n).toLocaleString()}`;
}

/** Short month + year: "Mar 2026" */
export function formatMonthYear(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

/** "2026-03-29" → "Sun Mar 29" */
export function formatDayLabel(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
