import React, { useCallback } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { GroupCard } from '@/components/cards/GroupCard';
import { CommunityCard } from '@/components/cards/CommunityCard';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { EmptyState } from '@/components/feedback/EmptyState';
import { GlassCard } from '@/components/brand/GlassCard';
import { uz } from '@/constants/strings';
import { spacing } from '@/constants/theme';
import { illustrations } from '@/constants/illustrations';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useOnboarding } from '@/store/OnboardingContext';

const BENEFITS: { label: string; detail?: string; image: ImageSourcePropType }[] = [
  { label: uz.onboarding.communityChatFeature, image: illustrations.communityChat },
  { label: uz.onboarding.localEventsFeature, detail: uz.onboarding.activeEvents(3), image: illustrations.localEvents },
  { label: uz.onboarding.supportFeature, image: illustrations.askForHelp },
];

export default function CommunityRecommendationScreen() {
  const router = useRouter();
  const { draft, update } = useOnboarding();

  const loader = useCallback(
    () =>
      communityService.getRecommended(
        draft.originCountry ?? '',
        draft.currentCountry ?? '',
        draft.currentCity ?? '',
      ),
    [draft.originCountry, draft.currentCountry, draft.currentCity],
  );
  const { data, loading, error, reload } = useAsyncData(loader);

  const toggleCommunity = (id: string) => {
    update({
      joinedCommunityIds: draft.joinedCommunityIds.includes(id)
        ? draft.joinedCommunityIds.filter((x) => x !== id)
        : [...draft.joinedCommunityIds, id],
    });
  };

  const toggleGroup = (id: string) => {
    update({
      joinedGroupIds: draft.joinedGroupIds.includes(id)
        ? draft.joinedGroupIds.filter((x) => x !== id)
        : [...draft.joinedGroupIds, id],
    });
  };

  const continueWithCommunity = () => {
    if (data?.main && !draft.joinedCommunityIds.includes(data.main.id)) {
      update({ joinedCommunityIds: [...draft.joinedCommunityIds, data.main.id] });
    }
    router.push('/(onboarding)/completion');
  };

  return (
    <StepScreen
      step={9}
      title={uz.onboarding.recommendationTitle}
      subtitle={uz.onboarding.recommendationSubtitle}
      onContinue={continueWithCommunity}
      continueLabel={uz.onboarding.joinCommunity}
      secondaryActionLabel={uz.onboarding.exploreFirst}
      onSecondaryAction={() => router.push('/(onboarding)/completion')}
      scroll={!loading && !error}
    >
      {loading ? <LoadingState /> : null}
      {error ? <ErrorState onRetry={reload} /> : null}
      {!loading && !error && data ? (
        <>
          <View style={styles.benefits}>
            {BENEFITS.map((benefit) => (
              <GlassCard key={benefit.label} compact style={styles.benefitCard}>
                <Image source={benefit.image} resizeMode="contain" style={styles.benefitImage} />
                <AppText variant="smallCaption" align="center" numberOfLines={2}>{benefit.label}</AppText>
                {benefit.detail ? (
                  <AppText variant="smallCaption" color="textMuted" align="center">{benefit.detail}</AppText>
                ) : null}
              </GlassCard>
            ))}
          </View>
          {data.main ? (
            <View style={styles.section}>
              <AppText variant="label" color="textMuted" style={styles.sectionLabel}>
                {uz.onboarding.mainCommunity}
              </AppText>
              <CommunityCard
                community={data.main}
                joined={draft.joinedCommunityIds.includes(data.main.id)}
                onPress={() => toggleCommunity(data.main!.id)}
                onToggleJoin={() => toggleCommunity(data.main!.id)}
              />
            </View>
          ) : null}
          {data.local ? (
            <View style={styles.section}>
              <AppText variant="label" color="textMuted" style={styles.sectionLabel}>
                {uz.onboarding.localCommunity}
              </AppText>
              <CommunityCard
                community={data.local}
                joined={draft.joinedCommunityIds.includes(data.local.id)}
                onPress={() => toggleCommunity(data.local!.id)}
                onToggleJoin={() => toggleCommunity(data.local!.id)}
              />
            </View>
          ) : null}
          {!data.main && !data.local ? (
            <EmptyState
              icon="people-outline"
              title={uz.communities.emptyTitle}
              body={uz.onboarding.recommendationSubtitle}
              compact
            />
          ) : null}
          {data.groups.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="label" color="textMuted" style={styles.sectionLabel}>
                {uz.onboarding.suggestedGroups}
              </AppText>
              {data.groups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onPress={() => toggleGroup(group.id)}
                  trailing={
                    <Button
                      label={
                        draft.joinedGroupIds.includes(group.id)
                          ? uz.onboarding.joined
                          : uz.onboarding.join
                      }
                      onPress={() => toggleGroup(group.id)}
                      variant={draft.joinedGroupIds.includes(group.id) ? 'secondary' : 'outline'}
                      small
                      fullWidth={false}
                    />
                  }
                />
              ))}
            </View>
          ) : null}
        </>
      ) : null}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  benefits: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.lg },
  benefitCard: { flex: 1, minWidth: 0, alignItems: 'center' },
  benefitImage: { width: '100%', height: 64 },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
});
