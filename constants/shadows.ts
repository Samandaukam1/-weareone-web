import { Platform, ViewStyle } from 'react-native';
import { brandColors } from './colors';

const make = (
  color: string,
  opacity: number,
  height: number,
  shadowRadius: number,
  elevation: number,
): ViewStyle =>
  Platform.select<ViewStyle>({
    android: { elevation },
    default: {
      shadowColor: color,
      shadowOpacity: opacity,
      shadowOffset: { width: 0, height },
      shadowRadius,
    },
  }) as ViewStyle;

export const shadows = {
  card: make('#101421', 0.08, 2, 10, 2),
  elevatedCard: make('#101421', 0.1, 4, 14, 4),
  floatingButton: make('#101421', 0.18, 4, 12, 6),
  modal: make('#101421', 0.16, 8, 24, 10),
  bottomSheet: make('#101421', 0.16, -4, 20, 12),
  /** Softened: former glow now reads as a slightly elevated card. */
  brandGlow: make(brandColors.blue, 0.16, 2, 10, 3),
} as const;

export type ShadowToken = keyof typeof shadows;
