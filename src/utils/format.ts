/** Format a number as a currency string. */
export function formatCurrency(
  value: number,
  currency = 'USD',
  notation: 'standard' | 'compact' = 'standard',
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation,
    maximumFractionDigits: notation === 'compact' ? 2 : 2,
    minimumFractionDigits: notation === 'compact' ? 0 : 2,
  }).format(value);
}

/** Format a number as a percentage string with optional sign prefix. */
export function formatPercent(value: number, decimals = 2, showSign = true): string {
  const pct = value.toFixed(decimals);
  return showSign && value >= 0 ? `+${pct}%` : `${pct}%`;
}

/** Format a plain number with locale-aware thousands separators. */
export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Compact AUM display: $4.82B, $892.4M, $48.2K */
export function formatAum(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9)  return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6)  return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3)  return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

/** Format a date string to readable form. */
export function formatDate(
  dateStr: string,
  style: 'short' | 'long' | 'datetime' = 'short',
): string {
  const date = new Date(dateStr);
  switch (style) {
    case 'long':
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    case 'datetime':
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    default:
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
  }
}

/** Initials from a full name: "Alexandra Chen" → "AC" */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
