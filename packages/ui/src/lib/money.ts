const units: Record<string, number> = {
  k: 1000,
  l: 100000,
  lakh: 100000,
  lac: 100000,
  cr: 10000000,
};
const grouping = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function parseMoney(text: string): number | null {
  const match = /^(\d*)(?:\.(\d*))?(k|lakh|lac|l|cr)?$/.exec(text.toLowerCase().replace(/[,₹\s]/g, ''));
  if (!match || !(match[1] || match[2])) return null;
  const digits = BigInt((match[1] || '0') + (match[2] || ''));
  const divisor = 10n ** BigInt(match[2]?.length ?? 0);
  const minor = digits * BigInt(units[match[3]] ?? 1) * 100n;
  if (minor % divisor || minor / divisor > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(minor / divisor) / 100;
}

export function formatMoney(value: number | null) {
  return value === null ? '' : grouping.format(value);
}

// Keep trailing decimal places while the user is editing.
export function groupMoneyDraft(text: string) {
  const plain = text.replace(/[,₹\s]/g, '');
  if (!/^\d+(\.\d*)?$/.test(plain) || parseMoney(plain) === null) return text;
  const [integer, decimal] = plain.split('.');
  return BigInt(integer).toLocaleString('en-IN') + (decimal === undefined ? '' : '.' + decimal);
}
