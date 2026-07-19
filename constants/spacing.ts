/** 4-point spacing scale. Use tokens, never magic numbers. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
  giant: 64,
} as const;

/** Default horizontal padding for screens. */
export const screenPadding = spacing.md;

/** Minimum comfortable touch target (accessibility). */
export const minTouchTarget = 44;

export type SpacingToken = keyof typeof spacing;
