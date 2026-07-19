import { HelpRequestCategory } from '@/types';

export const helpRequestCategories: HelpRequestCategory[] = [
  { id: 'housing', name: 'Uy-joy', icon: 'home-outline', relatedSkillIds: ['housing-search', 'lease-help'] },
  { id: 'work', name: 'Ish', icon: 'briefcase-outline', relatedSkillIds: ['job-advice', 'resume'] },
  { id: 'translation', name: 'Tarjima', icon: 'language-outline', relatedSkillIds: ['translation', 'doc-translation', 'medical-translation'] },
  { id: 'legal', name: "Yuridik yo'naltirish", icon: 'shield-checkmark-outline', relatedSkillIds: ['legal', 'immigration'] },
  { id: 'medical', name: "Tibbiy yo'naltirish", icon: 'pulse-outline', relatedSkillIds: ['find-doctor', 'nursing', 'first-aid'] },
  { id: 'airport', name: 'Aeroportdan kutib olish', icon: 'airplane-outline', relatedSkillIds: ['airport', 'driving'] },
  { id: 'transport', name: 'Transport', icon: 'car-outline', relatedSkillIds: ['driving', 'transport-help'] },
  { id: 'student', name: 'Talabalarga yordam', icon: 'school-outline', relatedSkillIds: ['student-support', 'university'] },
  { id: 'childcare', name: 'Bolaga qarash', icon: 'happy-outline', relatedSkillIds: ['childcare'] },
  { id: 'emergency', name: "Favqulodda yo'naltirish", icon: 'alert-circle-outline', relatedSkillIds: ['first-aid', 'local-tips'] },
  { id: 'local-info', name: "Mahalliy ma'lumot", icon: 'map-outline', relatedSkillIds: ['local-tips', 'city-tour', 'restaurants'] },
  { id: 'technology', name: 'Texnologiya', icon: 'laptop-outline', relatedSkillIds: ['it'] },
  { id: 'documents', name: 'Hujjatlar', icon: 'document-text-outline', relatedSkillIds: ['doc-translation', 'immigration'] },
  { id: 'other', name: 'Boshqa', icon: 'ellipsis-horizontal-outline', relatedSkillIds: [] },
];

export function getHelpRequestCategory(id: string): HelpRequestCategory | undefined {
  return helpRequestCategories.find((c) => c.id === id);
}
