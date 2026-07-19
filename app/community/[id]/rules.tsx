import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { spacing, radius, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';

export default function CommunityRulesScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const loader = useCallback(() => communityService.getCommunity(id ?? ''), [id]);
  const { data: community, loading, error, reload } = useAsyncData(loader);

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.communities.rules} />
      {loading ? (
        <LoadingState />
      ) : error || !community ? (
        <ErrorState onRetry={reload} />
      ) : (
        <Screen scroll safeBottom>
          <AppText variant="body" color="textSecondary" style={styles.intro}>
            {community.name}
          </AppText>
          {community.rules.map((rule, index) => (
            <View key={index} style={styles.ruleRow}>
              <View style={styles.ruleNumber}>
                <AppText variant="bodyMedium" style={styles.ruleNumberText}>
                  {index + 1}
                </AppText>
              </View>
              <AppText variant="body" style={styles.ruleText}>
                {rule}
              </AppText>
            </View>
          ))}
        </Screen>
      )}
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  intro: { marginTop: spacing.md, marginBottom: spacing.lg },
  ruleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  ruleNumber: {
    width: 28,
    height: 28,
    borderRadius: radius.circle,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleNumberText: { color: colors.primaryPressed },
  ruleText: { flex: 1, paddingTop: 3 },
});
