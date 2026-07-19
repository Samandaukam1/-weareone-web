export type ConversationKind = 'private' | 'group' | 'community';

export interface Conversation {
  id: string;
  kind: ConversationKind;
  /** For private chats: the other participant's user id. */
  peerUserId?: string;
  /** For group/community chats. */
  title?: string;
  avatarColor?: string;
  unreadCount: number;
  muted: boolean;
  lastMessageAt: string;
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  status: MessageStatus;
  /** Message id this one replies to, if any. */
  replyToId?: string;
}
