// Money, date and month helpers. Every figure on the site goes through these, so
// amounts and dates always read the same way.

const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const money0Fmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** $1,234.56 — the site's standard amount. */
export function money(cents) {
  return moneyFmt.format(cents / 100);
}

/** $1,235 — whole dollars, for big headline figures. */
export function money0(cents) {
  return money0Fmt.format(Math.round(cents / 100));
}

/** 1,234.56 without a currency sign, for chart labels. */
export function plain(cents) {
  return (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-11" -> "November 2026". */
export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${monthNames[m - 1]} ${y}`;
}

/** "2026-11" -> "Nov 2026" (short, for the month switcher). */
export function monthShort(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${monthNames[m - 1].slice(0, 3)} ${y}`;
}

/** "2026-11-24" -> "Mon, Nov 24". */
export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
  return `${day}, ${monthNames[m - 1].slice(0, 3)} ${d}`;
}

/** "2026-11" -> "2026-10", and "2026-01" -> "2025-12". */
export function prevMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** "2026-11" -> "2026-12". */
export function nextMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Escape text before it goes into the page. */
export function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
