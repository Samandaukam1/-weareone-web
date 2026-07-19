import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { EventCard } from '@/components/cards/EventCard';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { EmptyState } from '@/components/feedback/EmptyState';
import { useToast } from '@/components/feedback/Toast';
import { screenPadding, spacing, radius, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { formatDate, formatTime } from '@/utils/format';

export default function CommunityEventsScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { attendingEventIds, toggleAttending } = useContent();
  const { showToast } = useToast();
  const loader = useCallback(() => communityService.getEvents(id ?? undefined), [id]);
  const { data, loading, error, reload } = useAsyncData(loader);

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.communities.events} />
      {loading ? (
        <View style={styles.padded}>
          <ListSkeleton rows={4} />
        </View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(e) => e.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState icon="calendar-outline" title={uz.events.emptyTitle} body={uz.events.emptyBody} />
          }
          renderItem={({ item }) => {
            const attending = attendingEventIds.includes(item.id);
            return (
              <View style={styles.card}>
                <EventCard event={item} />
                <AppText variant="caption" color="textSecondary" style={styles.detail}>
                  {formatDate(item.startsAt)} · {formatTime(item.startsAt)}
                </AppText>
                <AppText variant="caption" color="textSecondary" numberOfLines={3}>
                  {item.description}
                </AppText>
                <Button
                  label={attending ? uz.events.attending : uz.events.attend}
                  onPress={() => {
                    toggleAttending(item.id);
                    showToast(attending ? uz.events.attend : uz.events.attending);
                  }}
                  variant={attending ? 'secondary' : 'outline'}
                  small
                  icon={attending ? 'checkmark' : undefined}
                />
              </View>
            );
          }}
        />
      )}
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  padded: { paddingHorizontal: screenPadding },
  list: { paddingHorizontal: screenPadding, paddingVertical: spacing.md, paddingBottom: spacing.giant },
  card: {
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radius.lg,
    gap: spacing.xs,
  },
  detail: { marginTop: -spacing.xs },
});
