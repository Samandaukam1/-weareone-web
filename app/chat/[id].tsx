import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { IconButton } from '@/components/buttons/IconButton';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { ActionSheet } from '@/components/feedback/ActionSheet';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { ReportSheet } from '@/components/feedback/ReportSheet';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { useToast } from '@/components/feedback/Toast';
import { radius, spacing, typography, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { messagingService } from '@/services/messagingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { getUser } from '@/data/mockUsers';
import { formatTime } from '@/utils/format';
import { Message } from '@/types';

export default function ChatScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<Message>>(null);
  const { showToast } = useToast();
  const loader = useCallback(async () => {
    const conversation = await messagingService.getConversation(id ?? '');
    if (!conversation) return null;
    const messages = await messagingService.getMessages(conversation.id);
    return { conversation, messages };
  }, [id]);
  const { data, loading, error, reload } = useAsyncData(loader);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [attachmentVisible, setAttachmentVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [blockVisible, setBlockVisible] = useState(false);
  const [reportedMessageId, setReportedMessageId] = useState<string | null>(null);
  const [reportProfileVisible, setReportProfileVisible] = useState(false);

  useEffect(() => {
    if (data) setMessages(data.messages);
  }, [data]);

  if (loading) {
    return <Screen padded={false}><ScreenHeader /><LoadingState /></Screen>;
  }
  if (error || !data) {
    return <Screen padded={false}><ScreenHeader /><ErrorState onRetry={reload} /></Screen>;
  }

  const { conversation } = data;
  const peer = conversation.peerUserId ? getUser(conversation.peerUserId) : undefined;
  const title = peer?.fullName ?? conversation.title ?? uz.messages.conversationNotFound;
  const subtitle = peer?.availability === 'available' ? uz.messages.online : conversation.muted ? uz.messages.muted : undefined;

  const send = async () => {
    const value = text.trim();
    if (!value) return;
    const optimistic: Message = {
      id: `optimistic-${Date.now()}`,
      conversationId: conversation.id,
      senderId: 'me',
      text: value,
      createdAt: new Date().toISOString(),
      status: 'sending',
      replyToId: replyTo?.id,
    };
    setMessages((current) => [...current, optimistic]);
    setText('');
    setReplyTo(null);
    try {
      const sent = await messagingService.sendMessage(conversation.id, value, optimistic.replyToId);
      setMessages((current) => current.map((message) => message.id === optimistic.id ? sent : message));
    } catch {
      setMessages((current) => current.filter((message) => message.id !== optimistic.id));
      showToast(uz.messages.sendFailed, 'error');
    }
  };

  const attachmentActions = [
    { key: 'image', label: uz.messages.attachImage, icon: 'image-outline' as const },
    { key: 'file', label: uz.messages.attachFile, icon: 'document-outline' as const },
    { key: 'location', label: uz.messages.attachLocation, icon: 'location-outline' as const },
    { key: 'voice', label: uz.messages.voiceMessage, icon: 'mic-outline' as const },
  ].map((action) => ({
    ...action,
    onPress: () => showToast(uz.messages.attachmentDemoToast, 'info'),
  }));

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={title}
        right={
          <IconButton icon="ellipsis-horizontal" onPress={() => setMenuVisible(true)} accessibilityLabel={uz.common.menu} />
        }
      />
      {subtitle ? <AppText variant="smallCaption" color="textSecondary" align="center" style={styles.subtitle}>{subtitle}</AppText> : null}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(message) => message.id}
          contentContainerStyle={styles.messages}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => {
            const mine = item.senderId === 'me';
            const replied = item.replyToId ? messages.find((message) => message.id === item.replyToId) : undefined;
            return (
              <Pressable
                onLongPress={() => setSelectedMessage(item)}
                delayLongPress={350}
                accessibilityRole="button"
                accessibilityLabel={item.text}
                style={[styles.bubbleRow, mine ? styles.mineRow : null]}
              >
                <View style={[styles.bubble, mine ? styles.mineBubble : styles.theirBubble]}>
                  {replied ? (
                    <View style={[styles.replyPreview, mine ? styles.mineReply : null]}>
                      <AppText variant="smallCaption" color={mine ? 'textOnPrimary' : 'textSecondary'} numberOfLines={1}>
                        {replied.text}
                      </AppText>
                    </View>
                  ) : null}
                  <AppText style={mine ? styles.mineText : undefined}>{item.text}</AppText>
                  <View style={styles.messageMeta}>
                    <AppText variant="smallCaption" color={mine ? 'textOnPrimary' : 'textMuted'}>{formatTime(item.createdAt)}</AppText>
                    {mine ? (
                      <Ionicons
                        name={item.status === 'sent' || item.status === 'sending' ? 'checkmark' : 'checkmark-done'}
                        size={14}
                        color={item.status === 'read' ? colors.primarySoft : colors.textOnPrimary}
                      />
                    ) : null}
                  </View>
                </View>
              </Pressable>
            );
          }}
        />

        {replyTo ? (
          <View style={styles.replyBar}>
            <View style={styles.flex}>
              <AppText variant="smallCaption" color="primary">{uz.messages.replyingTo}</AppText>
              <AppText variant="caption" numberOfLines={1}>{replyTo.text}</AppText>
            </View>
            <IconButton icon="close" onPress={() => setReplyTo(null)} accessibilityLabel={uz.common.close} size={18} />
          </View>
        ) : null}

        <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, spacing.xs) }]}>
          <IconButton icon="add" onPress={() => setAttachmentVisible(true)} accessibilityLabel={uz.messages.attachFile} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={uz.messages.inputPlaceholder}
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.input}
            accessibilityLabel={uz.messages.inputPlaceholder}
          />
          <IconButton
            icon="send"
            onPress={() => void send()}
            accessibilityLabel={uz.listings.create.submit}
            color={text.trim() ? colors.primary : colors.disabledText}
            disabled={!text.trim()}
          />
        </View>
      </KeyboardAvoidingView>

      <ActionSheet visible={attachmentVisible} onClose={() => setAttachmentVisible(false)} actions={attachmentActions} />
      <ActionSheet
        visible={selectedMessage !== null}
        onClose={() => setSelectedMessage(null)}
        actions={selectedMessage ? [
          { key: 'reply', label: uz.messages.reply, icon: 'return-up-back-outline', onPress: () => setReplyTo(selectedMessage) },
          { key: 'report', label: uz.messages.reportMessage, icon: 'flag-outline', destructive: true, onPress: () => setReportedMessageId(selectedMessage.id) },
        ] : []}
      />
      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title={title}
        actions={[
          ...(peer ? [{ key: 'block', label: uz.messages.blockUser, icon: 'ban-outline' as const, destructive: true, onPress: () => setBlockVisible(true) }] : []),
          ...(peer ? [{ key: 'report', label: uz.common.report, icon: 'flag-outline' as const, destructive: true, onPress: () => setReportProfileVisible(true) }] : []),
        ]}
      />
      <ConfirmDialog
        visible={blockVisible}
        title={uz.messages.blockConfirmTitle}
        body={uz.messages.blockConfirmBody}
        confirmLabel={uz.common.block}
        destructive
        onCancel={() => setBlockVisible(false)}
        onConfirm={() => {
          setBlockVisible(false);
          showToast(uz.messages.blockedToast, 'info');
        }}
      />
      <ReportSheet
        visible={reportedMessageId !== null}
        onClose={() => setReportedMessageId(null)}
        targetType="message"
        targetId={reportedMessageId ?? ''}
      />
      <ReportSheet
        visible={reportProfileVisible}
        onClose={() => setReportProfileVisible(false)}
        targetType="profile"
        targetId={peer?.id ?? ''}
      />
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  subtitle: { marginTop: -spacing.xs, marginBottom: spacing.xxs },
  messages: { padding: spacing.md, gap: spacing.xs },
  bubbleRow: { flexDirection: 'row', justifyContent: 'flex-start' },
  mineRow: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '82%', padding: spacing.sm, borderRadius: radius.lg, gap: spacing.xxs },
  mineBubble: { backgroundColor: colors.primary, borderBottomRightRadius: radius.sm },
  theirBubble: { backgroundColor: colors.surface, borderBottomLeftRadius: radius.sm },
  mineText: { color: colors.textOnPrimary },
  replyPreview: { borderLeftWidth: 2, borderLeftColor: colors.primary, paddingLeft: spacing.xs },
  mineReply: { borderLeftColor: colors.primarySoft },
  messageMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.xxs },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primaryLight,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: spacing.huge,
    maxHeight: spacing.giant + spacing.giant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    color: colors.textPrimary,
    ...typography.body,
  },
});
