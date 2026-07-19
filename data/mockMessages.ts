import { Conversation, Message } from '@/types';

export const mockConversations: Conversation[] = [
  {
    id: 'conv1',
    kind: 'private',
    peerUserId: 'u1',
    unreadCount: 2,
    muted: false,
    lastMessageAt: '2026-07-19T07:45:00Z',
  },
  {
    id: 'conv2',
    kind: 'private',
    peerUserId: 'u2',
    unreadCount: 0,
    muted: false,
    lastMessageAt: '2026-07-18T21:15:00Z',
  },
  {
    id: 'conv3',
    kind: 'group',
    title: "New Yorkdagi o'zbek talabalar",
    avatarColor: '#2E7CF6',
    unreadCount: 5,
    muted: true,
    lastMessageAt: '2026-07-19T06:30:00Z',
  },
  {
    id: 'conv4',
    kind: 'private',
    peerUserId: 'u5',
    unreadCount: 0,
    muted: false,
    lastMessageAt: '2026-07-17T18:00:00Z',
  },
  {
    id: 'conv5',
    kind: 'community',
    title: "New Yorkdagi o'zbekistonliklar",
    avatarColor: '#14724A',
    unreadCount: 12,
    muted: true,
    lastMessageAt: '2026-07-19T08:00:00Z',
  },
  {
    id: 'conv6',
    kind: 'private',
    peerUserId: 'u10',
    unreadCount: 0,
    muted: false,
    lastMessageAt: '2026-07-16T14:20:00Z',
  },
];

export const mockMessages: Message[] = [
  // conv1 — Dilshod Karimov
  { id: 'm1', conversationId: 'conv1', senderId: 'me', text: "Assalomu alaykum, Dilshod aka! Frontend e'loningizni ko'rdim. Hali dolzarbmi?", createdAt: '2026-07-19T07:30:00Z', status: 'read' },
  { id: 'm2', conversationId: 'conv1', senderId: 'u1', text: "Va alaykum assalom! Ha, dolzarb. React tajribangiz qancha?", createdAt: '2026-07-19T07:35:00Z', status: 'read' },
  { id: 'm3', conversationId: 'conv1', senderId: 'me', text: '3 yil. Asosan React va React Native bilan ishlaganman.', createdAt: '2026-07-19T07:38:00Z', status: 'read' },
  { id: 'm4', conversationId: 'conv1', senderId: 'u1', text: "Zo'r! Rezyumeningizni yuboring, jamoaga ko'rsataman.", createdAt: '2026-07-19T07:42:00Z', status: 'delivered' },
  { id: 'm5', conversationId: 'conv1', senderId: 'u1', text: "Ertaga qo'ng'iroq qilsam bo'ladimi?", createdAt: '2026-07-19T07:45:00Z', status: 'delivered' },
  // conv2 — Madina Rustamova
  { id: 'm6', conversationId: 'conv2', senderId: 'me', text: "Assalomu alaykum! Onam uchun shifokor kerak edi, yordam bera olasizmi?", createdAt: '2026-07-18T20:00:00Z', status: 'read' },
  { id: 'm7', conversationId: 'conv2', senderId: 'u2', text: "Albatta! Qaysi yo'nalishda? Chicago'da yaxshi shifokorlarni bilaman.", createdAt: '2026-07-18T20:30:00Z', status: 'read' },
  { id: 'm8', conversationId: 'conv2', senderId: 'me', text: 'Kardiolog kerak edi. Rus yoki o‘zbek tilida gaplashadigan bo‘lsa juda yaxshi.', createdAt: '2026-07-18T21:00:00Z', status: 'read' },
  { id: 'm9', conversationId: 'conv2', senderId: 'u2', text: "Dr. Aliyeva bor, ruscha gaplashadi. Kontaktini yuboraman.", createdAt: '2026-07-18T21:15:00Z', status: 'read' },
  // conv4 — Jamshid Abdullayev
  { id: 'm10', conversationId: 'conv4', senderId: 'me', text: "Salom! Shanba kuni JFK dan kutib olish mumkinmi? Parvoz 14:30 da qo'nadi.", createdAt: '2026-07-17T17:00:00Z', status: 'read' },
  { id: 'm11', conversationId: 'conv4', senderId: 'u5', text: "Salom! Ha, bo'ladi. Terminal raqamini ayting, kutib olaman.", createdAt: '2026-07-17T18:00:00Z', status: 'read' },
  // conv6 — Feruza Islomova
  { id: 'm12', conversationId: 'conv6', senderId: 'u10', text: "Assalomu alaykum! Ingliz tili klubimizga xush kelibsiz. Birinchi mashg'ulot juma kuni.", createdAt: '2026-07-16T14:20:00Z', status: 'read' },
];

export function getConversation(id: string): Conversation | undefined {
  return mockConversations.find((c) => c.id === id);
}

export function getMessagesFor(conversationId: string): Message[] {
  return mockMessages.filter((m) => m.conversationId === conversationId);
}
