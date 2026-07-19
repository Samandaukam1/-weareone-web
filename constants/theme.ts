import { colors, darkColors, brandColors, AppColors } from './colors';
import { typography, TypographyVariant } from './typography';
import { spacing, screenPadding, minTouchTarget } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';

export const iconSizes = {
  sm: 16,
  md: 22,
  lg: 28,
} as const;

export const avatarSizes = {
  sm: 36,
  md: 48,
  lg: 64,
  xl: 96,
} as const;

/** Animation duration tokens (ms) and a spring config for RN Animated. */
export const motion = {
  fast: 150,
  normal: 250,
  slow: 420,
  entrance: 260,
  ambient: 9000,
  spring: { damping: 18, stiffness: 220, mass: 1 },
} as const;

export const gradients = {
  primary: [brandColors.blue, brandColors.purple] as const,
  primaryPressed: [brandColors.deepBlue, '#5220C9'] as const,
  background: [brandColors.deepBackground, '#0A0D17', brandColors.deepBackground] as const,
  accent: [brandColors.brightBlue, brandColors.purple, brandColors.pink] as const,
  warmAccent: [brandColors.orange, brandColors.goldOrange] as const,
} as const;

/** Aggregated premium dark theme used throughout the shipped application. */
export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  iconSizes,
  avatarSizes,
  motion,
  gradients,
  screenPadding,
  minTouchTarget,
} as const;

export type Theme = typeof theme;
export {
  colors,
  darkColors,
  brandColors,
  typography,
  spacing,
  radius,
  shadows,
  screenPadding,
  minTouchTarget,
};
export type { AppColors, TypographyVariant };
