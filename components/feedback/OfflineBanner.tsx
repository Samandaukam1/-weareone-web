import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';

/**
 * Offline banner (mock). Shown when `visible` — later driven by a real
 * connectivity listener (expo-network / NetInfo).
 */
export function OfflineBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Ionicons name="cloud-offline-outline" size={16} color={colors.warning} />
      <AppText variant="caption" style={{ color: colors.warning }}>
        {uz.common.offline} — {uz.common.offlineBody}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warningSoft,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
});
