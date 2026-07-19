import { HelpRequest } from '@/types';

export const mockHelpRequests: HelpRequest[] = [
  {
    id: 'hr1',
    categoryId: 'housing',
    title: 'Ijara shartnomasini tushunishga yordam kerak',
    description:
      "Birinchi marta kvartira ijaraga olyapman. Shartnomada tushunarsiz bandlar bor. Kimdir birga ko'rib chiqa oladimi?",
    city: 'New York',
    country: 'US',
    urgency: 'soon',
    communityOnly: true,
    authorId: 'u12',
    createdAt: '2026-07-18T16:00:00Z',
    responderCount: 3,
    status: 'open',
  },
  {
    id: 'hr2',
    categoryId: 'medical',
    title: "O'zbek tilida gaplashadigan pediatr kerak",
    description: "Qizim uchun pediatr izlayapman. Queens yoki Brooklyn hududida bo'lsa yaxshi.",
    city: 'New York',
    country: 'US',
    urgency: 'urgent',
    communityOnly: false,
    authorId: 'u6',
    createdAt: '2026-07-19T05:00:00Z',
    responderCount: 5,
    status: 'open',
  },
  {
    id: 'hr3',
    categoryId: 'airport',
    title: 'Onamni JFK dan kutib olish kerak',
    description:
      "Onam birinchi marta kelyapti, ingliz tilini bilmaydi. Dushanba kuni 09:40 da qo'nadi. Haq to'layman.",
    city: 'New York',
    country: 'US',
    urgency: 'urgent',
    communityOnly: true,
    authorId: 'u8',
    createdAt: '2026-07-18T22:00:00Z',
    responderCount: 2,
    status: 'in-progress',
  },
  {
    id: 'hr4',
    categoryId: 'documents',
    title: 'Diplom tarjimasi qayerda qilinadi?',
    description: "Diplomimni rasmiy tarjima qildirishim kerak. Ishonchli joy tavsiya qila olasizmi?",
    city: 'Chicago',
    country: 'US',
    urgency: 'flexible',
    communityOnly: false,
    authorId: 'u9',
    createdAt: '2026-07-17T10:00:00Z',
    responderCount: 4,
    status: 'resolved',
  },
  {
    id: 'hr5',
    categoryId: 'student',
    title: 'Community college haqida maslahat',
    description:
      "O'qishni davom ettirmoqchiman. Community college'ga qanday hujjat topshiriladi? Tajribasi borlar yozsin.",
    city: 'Boston',
    country: 'US',
    urgency: 'flexible',
    communityOnly: false,
    authorId: 'u12',
    createdAt: '2026-07-16T13:00:00Z',
    responderCount: 6,
    status: 'open',
  },
];

export function getHelpRequest(id: string): HelpRequest | undefined {
  return mockHelpRequests.find((h) => h.id === id);
}
