import { Country, CountryRegion } from '@/types';

/**
 * Country catalogue (Uzbek names). `common: true` entries surface in the
 * "Ko'p tanlanadigan" section of country selectors.
 */
const baseCountries: Omit<Country, 'region'>[] = [
  { code: 'UZ', name: "O'zbekiston", flag: '🇺🇿', common: true },
  { code: 'US', name: "Amerika Qo'shma Shtatlari", flag: '🇺🇸', common: true },
  { code: 'RU', name: 'Rossiya', flag: '🇷🇺', common: true },
  { code: 'TR', name: 'Turkiya', flag: '🇹🇷', common: true },
  { code: 'DE', name: 'Germaniya', flag: '🇩🇪', common: true },
  { code: 'KR', name: 'Janubiy Koreya', flag: '🇰🇷', common: true },
  { code: 'KZ', name: "Qozog'iston", flag: '🇰🇿', common: true },
  { code: 'AE', name: 'Birlashgan Arab Amirliklari', flag: '🇦🇪', common: true },
  { code: 'GB', name: 'Buyuk Britaniya', flag: '🇬🇧', common: true },
  { code: 'PL', name: 'Polsha', flag: '🇵🇱', common: true },
  { code: 'AF', name: "Afg'oniston", flag: '🇦🇫' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'AT', name: 'Avstriya', flag: '🇦🇹' },
  { code: 'AU', name: 'Avstraliya', flag: '🇦🇺' },
  { code: 'AZ', name: 'Ozarbayjon', flag: '🇦🇿' },
  { code: 'BE', name: 'Belgiya', flag: '🇧🇪' },
  { code: 'BG', name: 'Bolgariya', flag: '🇧🇬' },
  { code: 'BR', name: 'Braziliya', flag: '🇧🇷' },
  { code: 'BY', name: 'Belarus', flag: '🇧🇾' },
  { code: 'CA', name: 'Kanada', flag: '🇨🇦' },
  { code: 'CH', name: 'Shveytsariya', flag: '🇨🇭' },
  { code: 'CN', name: 'Xitoy', flag: '🇨🇳' },
  { code: 'CZ', name: 'Chexiya', flag: '🇨🇿' },
  { code: 'DK', name: 'Daniya', flag: '🇩🇰' },
  { code: 'EG', name: 'Misr', flag: '🇪🇬' },
  { code: 'ES', name: 'Ispaniya', flag: '🇪🇸' },
  { code: 'FI', name: 'Finlandiya', flag: '🇫🇮' },
  { code: 'FR', name: 'Fransiya', flag: '🇫🇷' },
  { code: 'GE', name: 'Gruziya', flag: '🇬🇪' },
  { code: 'GR', name: 'Gretsiya', flag: '🇬🇷' },
  { code: 'HU', name: 'Vengriya', flag: '🇭🇺' },
  { code: 'ID', name: 'Indoneziya', flag: '🇮🇩' },
  { code: 'IE', name: 'Irlandiya', flag: '🇮🇪' },
  { code: 'IL', name: 'Isroil', flag: '🇮🇱' },
  { code: 'IN', name: 'Hindiston', flag: '🇮🇳' },
  { code: 'IT', name: 'Italiya', flag: '🇮🇹' },
  { code: 'JP', name: 'Yaponiya', flag: '🇯🇵' },
  { code: 'KG', name: "Qirg'iziston", flag: '🇰🇬' },
  { code: 'KW', name: 'Quvayt', flag: '🇰🇼' },
  { code: 'LT', name: 'Litva', flag: '🇱🇹' },
  { code: 'LV', name: 'Latviya', flag: '🇱🇻' },
  { code: 'MD', name: 'Moldova', flag: '🇲🇩' },
  { code: 'MX', name: 'Meksika', flag: '🇲🇽' },
  { code: 'MY', name: 'Malayziya', flag: '🇲🇾' },
  { code: 'NL', name: 'Niderlandiya', flag: '🇳🇱' },
  { code: 'NO', name: 'Norvegiya', flag: '🇳🇴' },
  { code: 'NZ', name: 'Yangi Zelandiya', flag: '🇳🇿' },
  { code: 'PT', name: 'Portugaliya', flag: '🇵🇹' },
  { code: 'QA', name: 'Qatar', flag: '🇶🇦' },
  { code: 'RO', name: 'Ruminiya', flag: '🇷🇴' },
  { code: 'SA', name: 'Saudiya Arabistoni', flag: '🇸🇦' },
  { code: 'SE', name: 'Shvetsiya', flag: '🇸🇪' },
  { code: 'SG', name: 'Singapur', flag: '🇸🇬' },
  { code: 'SK', name: 'Slovakiya', flag: '🇸🇰' },
  { code: 'TH', name: 'Tailand', flag: '🇹🇭' },
  { code: 'TJ', name: 'Tojikiston', flag: '🇹🇯' },
  { code: 'TM', name: 'Turkmaniston', flag: '🇹🇲' },
  { code: 'UA', name: 'Ukraina', flag: '🇺🇦' },
  { code: 'VN', name: 'Vyetnam', flag: '🇻🇳' },
  { code: 'ZA', name: 'Janubiy Afrika', flag: '🇿🇦' },
];

const REGION_CODES: Record<CountryRegion, readonly string[]> = {
  africa: ['EG', 'ZA'],
  americas: ['AR', 'BR', 'CA', 'MX', 'US'],
  asia: ['AF', 'AZ', 'CN', 'GE', 'ID', 'IN', 'JP', 'KG', 'KR', 'KZ', 'MY', 'SG', 'TH', 'TJ', 'TM', 'UZ', 'VN'],
  europe: ['AT', 'BE', 'BG', 'BY', 'CH', 'CZ', 'DE', 'DK', 'ES', 'FI', 'FR', 'GB', 'GR', 'HU', 'IE', 'IT', 'LT', 'LV', 'MD', 'NL', 'NO', 'PL', 'PT', 'RO', 'RU', 'SE', 'SK', 'TR', 'UA'],
  'middle-east': ['AE', 'IL', 'KW', 'QA', 'SA'],
  oceania: ['AU', 'NZ'],
};

function regionForCode(code: string): CountryRegion {
  return (Object.keys(REGION_CODES) as CountryRegion[]).find((region) =>
    REGION_CODES[region].includes(code),
  ) ?? 'asia';
}

export const countries: Country[] = baseCountries.map((country) => ({
  ...country,
  region: regionForCode(country.code),
}));

export const commonCountries = countries.filter((c) => c.common);

export function getCountry(code: string): Country | undefined {
  return countries.find((c) => c.code === code);
}

export function countryFlag(code: string): string {
  return getCountry(code)?.flag ?? '🌍';
}

export function countryName(code: string): string {
  return getCountry(code)?.name ?? code;
}
