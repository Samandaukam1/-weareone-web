import { Conversation, Message } from '@/types';
import { mockConversations, getConversation, getMessagesFor } from '@/data/mockMessages';
import { makeId } from '@/utils/ids';
import { simulateNetwork } from './delay';

const createdConversations: Conversation[] = [];
const sentMessages: Message[] = [];

/**
 * Messaging adapter. Later backed by Supabase Realtime; `sendMessage` keeps
 * the optimistic-update shape the UI already relies on.
 */
export const messagingService = {
  async getConversations(): Promise<Conversation[]> {
    await simulateNetwork();
    return [...createdConversations, ...mockConversations].sort((a, b) =>
      b.lastMessageAt.localeCompare(a.lastMessageAt),
    );
  },

  async getConversation(id: string): Promise<Conversation | undefined> {
    await simulateNetwork(200);
    return createdConversations.find((conversation) => conversation.id === id) ?? getConversation(id);
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    await simulateNetwork(300);
    return [
      ...getMessagesFor(conversationId),
      ...sentMessages.filter((message) => message.conversationId === conversationId),
    ];
  },

  async sendMessage(conversationId: string, text: string, replyToId?: string): Promise<Message> {
    await simulateNetwork(300);
    const message: Message = {
      id: makeId('m'),
      conversationId,
      senderId: 'me',
      text,
      createdAt: new Date().toISOString(),
      status: 'sent',
      replyToId,
    };
    sentMessages.push(message);
    const created = createdConversations.find((conversation) => conversation.id === conversationId);
    if (created) created.lastMessageAt = message.createdAt;
    return message;
  },

  /** Finds or creates the private conversation with a user. */
  async openConversationWith(userId: string): Promise<Conversation> {
    await simulateNetwork(250);
    const existing = mockConversations.find((c) => c.kind === 'private' && c.peerUserId === userId);
    if (existing) return existing;
    const created: Conversation = {
      id: `conv-new-${userId}`,
      kind: 'private',
      peerUserId: userId,
      unreadCount: 0,
      muted: false,
      lastMessageAt: new Date().toISOString(),
    };
    createdConversations.push(created);
    return created;
  },
};
