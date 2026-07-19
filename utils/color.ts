/** Darkens a #RRGGBB color by `amount` (0..1) — keeps the same hue family. */
export function darken(hex: string, amount: number): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return hex;
  const channel = (offset: number) => {
    const c = Math.round(parseInt(value.slice(offset, offset + 2), 16) * (1 - amount));
    return Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(2)}${channel(4)}`;
}

/** Logo-family palette used to colorize icons across the app. */
export const ICON_PALETTE = [
  '#087DFF', // ko'k
  '#7225FF', // binafsha
  '#FF3FA4', // pushti
  '#FF6900', // apelsin
  '#FFB000', // oltin
  '#21C5F6', // moviy
  '#12845F', // yashil
  '#C2255C', // magenta
] as const;

/** Deterministic palette color for an icon key — stable across renders. */
export function iconColorFor(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return ICON_PALETTE[hash % ICON_PALETTE.length];
}

/** #RRGGBB → rgba() with the given alpha (soft chip backgrounds). */
export function withAlpha(hex: string, alpha: number): string {
  const v = hex.replace('#', '');
  if (v.length !== 6) return hex;
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Real-world brand colors for social/contact platforms. */
export const PLATFORM_COLORS: Record<string, string> = {
  telegram: '#229ED9',
  instagram: '#E1306C',
  linkedin: '#0A66C2',
  facebook: '#1877F2',
  tiktok: '#FE2C55',
  youtube: '#FF0000',
  whatsapp: '#25D366',
  website: '#7225FF',
  email: '#FF6900',
  phone: '#12845F',
};

export function platformColorFor(platform: string): string {
  return PLATFORM_COLORS[platform] ?? '#087DFF';
}
