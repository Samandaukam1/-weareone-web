import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { NotificationRow } from '@/components/cards/NotificationRow';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { notificationService } from '@/services/notificationService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { NotificationCategory } from '@/types';

type CategoryFilter = NotificationCategory | 'all';

const CATEGORIES: CategoryFilter[] = [
  'all',
  'community',
  'messages',
  'listings',
  'groups',
  'verification',
  'system',
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const { readNotificationIds, markNotificationRead, markAllNotificationsRead } = useContent();
  const loader = useCallback(() => notificationService.getNotifications(), []);
  const { data, loading, error, reload } = useAsyncData(loader);
  const filtered = useMemo(
    () => (data ?? []).filter((notification) => category === 'all' || notification.category === category),
    [data, category],
  );

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={uz.notifications.title}
        right={
          <Button
            label={uz.notifications.markAllRead}
            onPress={() => markAllNotificationsRead((data ?? []).map((notification) => notification.id))}
            variant="ghost"
            small
            fullWidth={false}
          />
        }
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {CATEGORIES.map((item) => (
          <Chip
            key={item}
            label={uz.notifications.categories[item]}
            selected={category === item}
            onPress={() => setCategory(item)}
          />
        ))}
      </ScrollView>
      {loading ? (
        <View style={styles.content}><ListSkeleton rows={6} /></View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(notification) => notification.id}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState icon="notifications-outline" title={uz.notifications.emptyTitle} body={uz.notifications.emptyBody} />
          }
          ListFooterComponent={
            <Button
              label={uz.notifications.settingsLink}
              onPress={() => router.push('/profile/settings')}
              variant="ghost"
              icon="settings-outline"
              style={styles.settings}
            />
          }
          renderItem={({ item }) => (
            <NotificationRow
              notification={item}
              read={item.read || readNotificationIds.includes(item.id)}
              onPress={() => {
                markNotificationRead(item.id);
                if (item.targetPath) router.push(item.targetPath as Href);
              }}
            />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl },
  settings: { marginTop: spacing.lg },
});
