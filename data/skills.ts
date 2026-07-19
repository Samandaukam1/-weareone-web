import { HelpSkillCategory } from '@/types';

export interface SkillOption {
  id: string;
  name: string;
  category: HelpSkillCategory;
}

export const skillCategoryLabels: Record<HelpSkillCategory, string> = {
  professional: 'Kasbiy',
  daily: 'Kundalik hayot',
  health: "Sog'liq va parvarish",
  relocation: "Ko'chib kelish",
  community: 'Hamjamiyat',
};

/** Catalogue for the mandatory "Men nimalarda yordam bera olaman?" step. */
export const skillOptions: SkillOption[] = [
  // Professional
  { id: 'it', name: 'IT va dasturlash', category: 'professional' },
  { id: 'design', name: 'Grafik dizayn', category: 'professional' },
  { id: 'marketing', name: 'Marketing', category: 'professional' },
  { id: 'smm', name: 'SMM', category: 'professional' },
  { id: 'accounting', name: 'Buxgalteriya', category: 'professional' },
  { id: 'business', name: 'Biznes maslahati', category: 'professional' },
  { id: 'legal', name: 'Yuridik maslahat', category: 'professional' },
  { id: 'translation', name: 'Tarjima', category: 'professional' },
  { id: 'photo', name: 'Fotografiya', category: 'professional' },
  { id: 'video', name: 'Videografiya', category: 'professional' },
  { id: 'education', name: "Ta'lim", category: 'professional' },
  { id: 'english', name: 'Ingliz tili', category: 'professional' },
  { id: 'local-language', name: 'Mahalliy til', category: 'professional' },
  { id: 'resume', name: 'Rezyume tayyorlash', category: 'professional' },
  { id: 'job-advice', name: "Ish topish bo'yicha maslahat", category: 'professional' },
  // Daily life
  { id: 'cooking', name: 'Ovqat tayyorlash', category: 'daily' },
  { id: 'cleaning', name: 'Uy tozalash', category: 'daily' },
  { id: 'childcare', name: 'Bolaga qarash', category: 'daily' },
  { id: 'eldercare', name: 'Qariyalarga yordam', category: 'daily' },
  { id: 'driving', name: 'Haydovchilik', category: 'daily' },
  { id: 'airport', name: 'Aeroportdan kutib olish', category: 'daily' },
  { id: 'delivery', name: 'Yuk tashish', category: 'daily' },
  { id: 'moving', name: "Uy ko'chirish", category: 'daily' },
  { id: 'repair', name: "Ta'mirlash", category: 'daily' },
  { id: 'electric', name: 'Elektrik', category: 'daily' },
  { id: 'plumbing', name: 'Santexnika', category: 'daily' },
  { id: 'car-repair', name: "Avtomobil ta'miri", category: 'daily' },
  { id: 'haircut', name: 'Soch olish', category: 'daily' },
  { id: 'sewing', name: 'Tikuvchilik', category: 'daily' },
  // Health and care
  { id: 'nursing', name: 'Hamshiralik', category: 'health' },
  { id: 'first-aid', name: 'Birinchi yordam', category: 'health' },
  { id: 'find-doctor', name: 'Shifokor topishga yordam', category: 'health' },
  { id: 'medical-translation', name: 'Tibbiy tarjima', category: 'health' },
  { id: 'psychology', name: "Psixologik qo'llab-quvvatlash", category: 'health' },
  { id: 'disability-support', name: "Nogironligi bo'lgan insonlarga yordam", category: 'health' },
  // Relocation
  { id: 'housing-search', name: 'Uy topish', category: 'relocation' },
  { id: 'lease-help', name: 'Ijara shartnomasini tushuntirish', category: 'relocation' },
  { id: 'doc-translation', name: 'Hujjatlarni tarjima qilish', category: 'relocation' },
  { id: 'immigration', name: "Immigratsiya bo'yicha umumiy yo'naltirish", category: 'relocation' },
  { id: 'city-tour', name: 'Shahar bilan tanishtirish', category: 'relocation' },
  { id: 'transport-help', name: "Transport bo'yicha yordam", category: 'relocation' },
  { id: 'university', name: 'Universitet tanlash', category: 'relocation' },
  { id: 'student-support', name: 'Talabalar uchun yordam', category: 'relocation' },
  { id: 'school-search', name: 'Maktab topish', category: 'relocation' },
  { id: 'kindergarten', name: "Bog'cha topish", category: 'relocation' },
  // Community
  { id: 'events', name: 'Tadbir tashkil qilish', category: 'community' },
  { id: 'sports', name: 'Sport', category: 'community' },
  { id: 'volunteering', name: "Ko'ngillilik", category: 'community' },
  { id: 'mentoring', name: 'Mentorlik', category: 'community' },
  { id: 'newcomer-welcome', name: 'Yangi kelganlarni kutib olish', category: 'community' },
  { id: 'local-tips', name: 'Mahalliy tavsiyalar', category: 'community' },
  { id: 'restaurants', name: 'Restoran tavsiyalari', category: 'community' },
  { id: 'travel', name: "Sayohat bo'yicha yordam", category: 'community' },
];

export function getSkillOption(id: string): SkillOption | undefined {
  return skillOptions.find((s) => s.id === id);
}
