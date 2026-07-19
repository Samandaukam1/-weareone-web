import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { SearchBar } from '@/components/forms/SearchBar';
import { ConversationRow } from '@/components/cards/ConversationRow';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { spacing, screenPadding } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { messagingService } from '@/services/messagingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { getMessagesFor } from '@/data/mockMessages';
import { getUser } from '@/data/mockUsers';
import { formatTime, relativeDay } from '@/utils/format';
import { useAppTheme } from '@/store/ThemeContext';

export default function MessagesTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const [query, setQuery] = useState('');
  const loader = useCallback(() => messagingService.getConversations(), []);
  const { data, loading, error, reload } = useAsyncData(loader);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? [])
      .map((conversation) => {
        const peer = conversation.peerUserId ? getUser(conversation.peerUserId) : undefined;
        const title = peer?.fullName ?? conversation.title ?? uz.messages.conversationNotFound;
        const messages = getMessagesFor(conversation.id);
        const latest = messages[messages.length - 1];
        return { conversation, peer, title, latest };
      })
      .filter(
        (row) =>
          !q || row.title.toLowerCase().includes(q) || row.latest?.text.toLowerCase().includes(q),
      );
  }, [data, query]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <AppText variant="largeTitle">{uz.messages.title}</AppText>
        <SearchBar value={query} onChangeText={setQuery} placeholder={uz.messages.searchPlaceholder} />
      </View>
      {loading ? (
        <View style={styles.padded}>
          <ListSkeleton rows={6} />
        </View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(row) => row.conversation.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubbles-outline"
              title={uz.messages.emptyTitle}
              body={uz.messages.emptyBody}
            />
          }
          renderItem={({ item }) => (
            <ConversationRow
              title={item.title}
              subtitle={item.latest?.text ?? uz.messages.emptyBody}
              time={
                item.latest
                  ? relativeDay(item.latest.createdAt)
                  : formatTime(item.conversation.lastMessageAt)
              }
              avatarColor={item.peer?.avatarColor ?? item.conversation.avatarColor ?? colors.primary}
              avatarUri={item.peer?.avatarUrl}
              unreadCount={item.conversation.unreadCount}
              muted={item.conversation.muted}
              online={item.peer?.availability === 'available'}
              verified={item.peer?.verifications.some((v) => v.status === 'verified')}
              onPress={() =>
                router.push({ pathname: '/chat/[id]', params: { id: item.conversation.id } })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  padded: { paddingHorizontal: screenPadding },
  listContent: { paddingHorizontal: screenPadding, paddingBottom: spacing.giant },
});
