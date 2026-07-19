import React, { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { HelpRequestCard } from '@/components/cards/HelpRequestCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { radius, shadows, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { helpService } from '@/services/helpService';
import { useAsyncData } from '@/hooks/useAsyncData';

export default function HelpRequestsScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const loader = useCallback(() => helpService.getHelpRequests(), []);
  const { data, loading, error, reload } = useAsyncData(loader);

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.help.requestsTitle} />
      {loading ? (
        <View style={styles.content}><ListSkeleton rows={5} /></View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(request) => request.id}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon="hand-left-outline" title={uz.help.requestsTitle} body={uz.common.emptySearchBody} />}
          renderItem={({ item }) => (
            <HelpRequestCard
              request={item}
              onPress={() => router.push({ pathname: '/help-request/[id]', params: { id: item.id } })}
            />
          )}
        />
      )}
      <Pressable
        onPress={() => router.push('/help-request/create')}
        accessibilityRole="button"
        accessibilityLabel={uz.help.newRequest}
        style={({ pressed }) => [styles.fab, shadows.floatingButton, pressed ? styles.pressed : null]}
      >
        <Ionicons name="add" size={28} color={colors.textOnPrimary} />
      </Pressable>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.giant + spacing.giant, gap: spacing.sm },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: spacing.giant,
    height: spacing.giant,
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.primaryPressed },
});
