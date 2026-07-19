import { uz } from '@/constants/strings';

/** "JQ" from "Jahongir Qurbonov" — used by initial avatars. */
export function initials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const MONTHS_UZ = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr',
];

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS_UZ[d.getMonth()]}, ${d.getFullYear()}`;
}

export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS_UZ[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  const h = `${d.getHours()}`.padStart(2, '0');
  const m = `${d.getMinutes()}`.padStart(2, '0');
  return `${h}:${m}`;
}

/** Short relative label for list rows: "12:40", "Kecha", "15-iyul". */
export function relativeDay(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfThat = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfThat.getTime()) / 86400000);
  if (diffDays <= 0) return formatTime(iso);
  if (diffDays === 1) return uz.common.yesterday;
  return `${d.getDate()}-${MONTHS_UZ[d.getMonth()]}`;
}

export function formatPrice(price: number | null, currency: string, negotiable: boolean): string {
  if (price === null || price === 0) {
    return negotiable ? uz.common.negotiable : uz.common.free;
  }
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '';
  const formatted = price.toLocaleString('en-US');
  return symbol ? `${symbol}${formatted}` : `${formatted} ${currency}`;
}

export function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return `${n}`;
}
