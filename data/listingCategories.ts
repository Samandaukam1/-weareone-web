import { ListingCategory, ListingPrimaryCategory } from '@/types';

/** Icon names come from Ionicons (@expo/vector-icons). */
export const listingCategories: ListingCategory[] = [
  // Primary
  { id: 'job', name: 'Ish', primary: 'job', icon: 'briefcase-outline' },
  { id: 'housing', name: 'Uy', primary: 'housing', icon: 'home-outline' },
  { id: 'vehicle', name: 'Avtomobil', primary: 'vehicle', icon: 'car-outline' },

  // Professional services
  { id: 'it-services', name: 'IT xizmatlari', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'laptop-outline' },
  { id: 'programming', name: 'Dasturlash', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'code-slash-outline' },
  { id: 'design', name: 'Grafik dizayn', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'color-palette-outline' },
  { id: 'smm-marketing', name: 'SMM va marketing', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'megaphone-outline' },
  { id: 'accounting', name: 'Buxgalteriya', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'calculator-outline' },
  { id: 'business', name: 'Biznes xizmatlari', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'trending-up-outline' },
  { id: 'consulting', name: 'Konsalting', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'chatbubbles-outline' },
  { id: 'photo', name: 'Fotografiya', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'camera-outline' },
  { id: 'video', name: 'Video xizmatlari', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'videocam-outline' },
  { id: 'translation', name: 'Tarjima', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'language-outline' },
  { id: 'documents', name: 'Hujjat tayyorlash', primary: 'other', section: 'Kasbiy xizmatlar', icon: 'document-text-outline' },

  // Legal and relocation
  { id: 'legal', name: 'Yuridik xizmatlar', primary: 'other', section: "Huquq va ko'chib kelish", icon: 'shield-checkmark-outline' },
  { id: 'immigration', name: "Immigratsiya bo'yicha yordam", primary: 'other', section: "Huquq va ko'chib kelish", icon: 'airplane-outline' },
  { id: 'visa', name: "Viza bo'yicha umumiy yo'naltirish", primary: 'other', section: "Huquq va ko'chib kelish", icon: 'id-card-outline' },
  { id: 'doc-translation', name: 'Hujjat tarjimasi', primary: 'other', section: "Huquq va ko'chib kelish", icon: 'documents-outline' },
  { id: 'notary', name: 'Notarial xizmatlar', primary: 'other', section: "Huquq va ko'chib kelish", icon: 'create-outline' },
  { id: 'insurance', name: "Sug'urta", primary: 'other', section: "Huquq va ko'chib kelish", icon: 'umbrella-outline' },
  { id: 'tax', name: 'Soliq maslahati', primary: 'other', section: "Huquq va ko'chib kelish", icon: 'receipt-outline' },

  // Education
  { id: 'language-courses', name: 'Til kurslari', primary: 'other', section: "Ta'lim", icon: 'school-outline' },
  { id: 'tutor', name: 'Repetitor', primary: 'other', section: "Ta'lim", icon: 'book-outline' },
  { id: 'university-advice', name: "Universitet bo'yicha maslahat", primary: 'other', section: "Ta'lim", icon: 'library-outline' },
  { id: 'student-services', name: 'Talabalar xizmatlari', primary: 'other', section: "Ta'lim", icon: 'people-outline' },
  { id: 'pro-courses', name: 'Kasbiy kurslar', primary: 'other', section: "Ta'lim", icon: 'ribbon-outline' },
  { id: 'kids-education', name: "Bolalar ta'limi", primary: 'other', section: "Ta'lim", icon: 'happy-outline' },

  // Health and care
  { id: 'nurse', name: 'Hamshira', primary: 'other', section: "Sog'liq va parvarish", icon: 'medkit-outline' },
  { id: 'find-doctor', name: 'Shifokor topish', primary: 'other', section: "Sog'liq va parvarish", icon: 'pulse-outline' },
  { id: 'dentist', name: 'Stomatolog', primary: 'other', section: "Sog'liq va parvarish", icon: 'medical-outline' },
  { id: 'psychologist', name: 'Psixolog', primary: 'other', section: "Sog'liq va parvarish", icon: 'heart-outline' },
  { id: 'eldercare', name: 'Qariyalarga qarash', primary: 'other', section: "Sog'liq va parvarish", icon: 'accessibility-outline' },
  { id: 'childcare', name: 'Bolaga qarash', primary: 'other', section: "Sog'liq va parvarish", icon: 'body-outline' },
  { id: 'disability-support', name: "Nogironligi bo'lgan insonlarga yordam", primary: 'other', section: "Sog'liq va parvarish", icon: 'hand-left-outline' },

  // Home services
  { id: 'cleaning', name: 'Uy tozalash', primary: 'other', section: 'Uy xizmatlari', icon: 'sparkles-outline' },
  { id: 'repair', name: "Ta'mirlash", primary: 'other', section: 'Uy xizmatlari', icon: 'hammer-outline' },
  { id: 'electrician', name: 'Elektrik', primary: 'other', section: 'Uy xizmatlari', icon: 'flash-outline' },
  { id: 'plumber', name: 'Santexnik', primary: 'other', section: 'Uy xizmatlari', icon: 'water-outline' },
  { id: 'furniture', name: "Mebel yig'ish", primary: 'other', section: 'Uy xizmatlari', icon: 'construct-outline' },
  { id: 'moving', name: "Ko'chirish xizmati", primary: 'other', section: 'Uy xizmatlari', icon: 'cube-outline' },
  { id: 'construction', name: 'Qurilish', primary: 'other', section: 'Uy xizmatlari', icon: 'business-outline' },
  { id: 'garden', name: "Bog' ishlari", primary: 'other', section: 'Uy xizmatlari', icon: 'leaf-outline' },

  // Transport
  { id: 'airport-transfer', name: 'Aeroport transferi', primary: 'other', section: 'Transport', icon: 'airplane-outline' },
  { id: 'taxi', name: 'Taksi', primary: 'other', section: 'Transport', icon: 'car-sport-outline' },
  { id: 'cargo', name: 'Yuk tashish', primary: 'other', section: 'Transport', icon: 'bus-outline' },
  { id: 'car-rental', name: 'Avtomobil ijarasi', primary: 'other', section: 'Transport', icon: 'key-outline' },
  { id: 'car-repair', name: "Avtomobil ta'miri", primary: 'other', section: 'Transport', icon: 'build-outline' },
  { id: 'car-parts', name: 'Avtomobil ehtiyot qismlari', primary: 'other', section: 'Transport', icon: 'cog-outline' },

  // Food and lifestyle
  { id: 'national-food', name: 'Milliy taomlar', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'restaurant-outline' },
  { id: 'cooking', name: 'Ovqat tayyorlash', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'flame-outline' },
  { id: 'catering', name: 'Catering', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'pizza-outline' },
  { id: 'restaurant', name: 'Restoran', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'storefront-outline' },
  { id: 'bakery', name: 'Nonvoyxona', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'cafe-outline' },
  { id: 'beauty', name: "Go'zallik xizmatlari", primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'rose-outline' },
  { id: 'barber', name: 'Sartarosh', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'cut-outline' },
  { id: 'sewing', name: 'Tikuvchilik', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'shirt-outline' },
  { id: 'fitness', name: 'Sport va fitness', primary: 'other', section: 'Oziq-ovqat va turmush', icon: 'barbell-outline' },

  // Marketplace
  { id: 'electronics', name: 'Elektronika', primary: 'other', section: 'Bozor', icon: 'phone-portrait-outline' },
  { id: 'furniture-sale', name: 'Mebel', primary: 'other', section: 'Bozor', icon: 'bed-outline' },
  { id: 'clothes', name: 'Kiyim', primary: 'other', section: 'Bozor', icon: 'shirt-outline' },
  { id: 'kids-items', name: 'Bolalar buyumlari', primary: 'other', section: 'Bozor', icon: 'balloon-outline' },
  { id: 'home-goods', name: 'Uy jihozlari', primary: 'other', section: 'Bozor', icon: 'tv-outline' },
  { id: 'give-away', name: 'Bepul beriladi', primary: 'other', section: 'Bozor', icon: 'gift-outline' },
  { id: 'for-sale', name: 'Sotiladi', primary: 'other', section: 'Bozor', icon: 'pricetag-outline' },
  { id: 'wanted', name: 'Sotib olinadi', primary: 'other', section: 'Bozor', icon: 'search-outline' },

  // Community
  { id: 'events', name: 'Tadbirlar', primary: 'other', section: 'Hamjamiyat', icon: 'calendar-outline' },
  { id: 'partner-search', name: 'Hamkor izlash', primary: 'other', section: 'Hamjamiyat', icon: 'people-circle-outline' },
  { id: 'volunteers', name: "Ko'ngillilar", primary: 'other', section: 'Hamjamiyat', icon: 'heart-circle-outline' },
  { id: 'lost', name: "Yo'qolgan buyum", primary: 'other', section: 'Hamjamiyat', icon: 'help-circle-outline' },
  { id: 'found', name: 'Topilgan buyum', primary: 'other', section: 'Hamjamiyat', icon: 'checkmark-circle-outline' },
  { id: 'help-request', name: "Yordam so'rovi", primary: 'other', section: 'Hamjamiyat', icon: 'hand-right-outline' },
  { id: 'other-misc', name: 'Boshqa', primary: 'other', section: 'Hamjamiyat', icon: 'ellipsis-horizontal-outline' },
];

export function getListingCategory(id: string): ListingCategory | undefined {
  return listingCategories.find((c) => c.id === id);
}

export const primaryCategoryIds: ListingPrimaryCategory[] = ['job', 'housing', 'vehicle', 'other'];

/** Categories under "Boshqa", grouped by section, preserving catalogue order. */
export function otherCategorySections(): { section: string; items: ListingCategory[] }[] {
  const sections: { section: string; items: ListingCategory[] }[] = [];
  for (const cat of listingCategories) {
    if (cat.primary !== 'other' || !cat.section) continue;
    const existing = sections.find((s) => s.section === cat.section);
    if (existing) existing.items.push(cat);
    else sections.push({ section: cat.section, items: [cat] });
  }
  return sections;
}
