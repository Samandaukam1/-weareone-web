import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { spacing, radius } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { Verification, VerificationType } from '@/types';
import { useAppTheme } from '@/store/ThemeContext';

/**
 * Badge priority: only the single most meaningful badge is shown next to a
 * name — never a row of icons.
 */
const PRIORITY: VerificationType[] = [
  'official',
  'moderator',
  'organization',
  'business',
  'professional',
  'identity',
  'community',
  'phone',
  'email',
];

const ICONS: Record<VerificationType, keyof typeof Ionicons.glyphMap> = {
  official: 'shield-checkmark',
  moderator: 'shield-half',
  organization: 'business',
  business: 'briefcase',
  professional: 'ribbon',
  identity: 'checkmark-circle',
  community: 'people-circle',
  phone: 'checkmark-circle',
  email: 'checkmark-circle',
};

export function topVerification(verifications: Verification[]): VerificationType | null {
  for (const type of PRIORITY) {
    if (verifications.some((v) => v.type === type && v.status === 'verified')) return type;
  }
  return null;
}

interface VerifiedBadgeProps {
  verifications: Verification[];
  size?: number;
  /** Also render the badge's label text (used on profile screens). */
  withLabel?: boolean;
}

export function VerifiedBadge({ verifications, size = 16, withLabel = false }: VerifiedBadgeProps) {
  const { colors } = useAppTheme();
  const top = topVerification(verifications);
  if (!top) return null;
  const isGold = top === 'business' || top === 'organization';
  const color = isGold ? colors.premium : colors.verified;
  const icon = <Ionicons name={ICONS[top]} size={size} color={color} />;

  if (!withLabel) {
    return (
      <View accessibilityLabel={uz.verification.badges[top]} accessible>
        {icon}
      </View>
    );
  }
  return (
    <View
      style={[styles.labelWrap, { backgroundColor: isGold ? colors.premiumSoft : colors.verifiedSoft }]}
      accessible
      accessibilityLabel={uz.verification.badges[top]}
    >
      {icon}
      <AppText variant="label" style={{ color }}>
        {uz.verification.badges[top]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
});
