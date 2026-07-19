
/** Brand hues derived from the shipped Weareone logo. Never change these. */
export const brandColors = {
  deepBackground: '#0F1219',
  darkNavy: '#151A28',
  elevatedNavy: '#1B2132',
  blue: '#087DFF',
  deepBlue: '#083DDD',
  brightBlue: '#21C5F6',
  purple: '#7225FF',
  pink: '#FF3FA4',
  orange: '#FF6900',
  goldOrange: '#FFB000',
  white: '#FFFFFF',
  muted: '#A9B1C7',
} as const;

/**
 * LIGHT palette — the default, primary appearance of the app.
 * The application always opens in light mode; dark is an explicit user choice.
 */
export const lightColors = {
  primary: brandColors.blue,
  primaryPressed: brandColors.deepBlue,
  primaryLight: 'rgba(8, 125, 255, 0.10)',
  primarySoft: 'rgba(8, 125, 255, 0.16)',
  primaryDark: brandColors.deepBlue,

  background: '#F7F8FC',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  glass: '#FFFFFF',

  textPrimary: '#111425',
  textSecondary: '#4E5871',
  textMuted: '#737D95',
  textOnPrimary: brandColors.white,

  border: 'rgba(17, 20, 37, 0.10)',
  borderStrong: 'rgba(17, 20, 37, 0.16)',
  divider: 'rgba(17, 20, 37, 0.07)',

  success: '#12845F',
  successSoft: 'rgba(18, 132, 95, 0.10)',
  warning: '#B76A00',
  warningSoft: 'rgba(183, 106, 0, 0.10)',
  error: '#CF3650',
  errorSoft: 'rgba(207, 54, 80, 0.09)',
  info: brandColors.deepBlue,
  infoSoft: 'rgba(8, 61, 221, 0.09)',

  verified: brandColors.blue,
  verifiedSoft: 'rgba(8, 125, 255, 0.10)',
  premium: '#A65F00',
  premiumSoft: 'rgba(166, 95, 0, 0.10)',
  online: '#12845F',

  brandDeepBlue: brandColors.deepBlue,
  brandBrightBlue: brandColors.blue,
  brandPurple: brandColors.purple,
  brandPink: '#D92880',
  brandOrange: '#D95500',
  brandGold: '#B76A00',
  glowBlue: 'rgba(8, 125, 255, 0.10)',
  glowPurple: 'rgba(114, 37, 255, 0.08)',

  overlay: 'rgba(17, 20, 37, 0.45)',
  pressedOverlay: 'rgba(17, 20, 37, 0.05)',
  disabledBackground: '#E2E6F0',
  disabledText: '#9299AA',
  skeleton: '#E7EAF2',
  skeletonHighlight: '#F2F4F9',
} as const;

export type AppColors = { [K in keyof typeof lightColors]: string };

/**
 * DARK palette — soft charcoal/navy, never absolute black.
 * Applied only when the user explicitly selects dark (or system while dark).
 */
export const darkColors: AppColors = {
  primary: brandColors.blue,
  primaryPressed: brandColors.deepBlue,
  primaryLight: 'rgba(8, 125, 255, 0.14)',
  primarySoft: 'rgba(8, 125, 255, 0.20)',
  primaryDark: brandColors.brightBlue,

  background: brandColors.deepBackground,
  surface: brandColors.darkNavy,
  surfaceElevated: brandColors.elevatedNavy,
  glass: brandColors.darkNavy,

  textPrimary: '#F2F4FA',
  textSecondary: '#C8CFE2',
  textMuted: brandColors.muted,
  textOnPrimary: brandColors.white,

  border: 'rgba(255, 255, 255, 0.10)',
  borderStrong: 'rgba(255, 255, 255, 0.18)',
  divider: 'rgba(255, 255, 255, 0.07)',

  success: '#32D7A0',
  successSoft: 'rgba(50, 215, 160, 0.12)',
  warning: brandColors.goldOrange,
  warningSoft: 'rgba(255, 176, 0, 0.12)',
  error: '#FF647C',
  errorSoft: 'rgba(255, 100, 124, 0.12)',
  info: brandColors.brightBlue,
  infoSoft: 'rgba(33, 197, 246, 0.12)',

  verified: brandColors.brightBlue,
  verifiedSoft: 'rgba(33, 197, 246, 0.12)',
  premium: brandColors.goldOrange,
  premiumSoft: 'rgba(255, 176, 0, 0.12)',
  online: '#32D7A0',

  brandDeepBlue: brandColors.deepBlue,
  brandBrightBlue: brandColors.brightBlue,
  brandPurple: brandColors.purple,
  brandPink: brandColors.pink,
  brandOrange: brandColors.orange,
  brandGold: brandColors.goldOrange,
  glowBlue: 'rgba(8, 125, 255, 0.20)',
  glowPurple: 'rgba(114, 37, 255, 0.16)',

  overlay: 'rgba(2, 3, 8, 0.72)',
  pressedOverlay: 'rgba(255, 255, 255, 0.07)',
  disabledBackground: '#232A3C',
  disabledText: '#687087',
  skeleton: '#1F2537',
  skeletonHighlight: '#283047',
};

/**
 * Static default palette = LIGHT. Files that cannot subscribe to the theme
 * (StyleSheet fallbacks) read this; interactive components use useAppTheme.
 */
export const colors = lightColors;
