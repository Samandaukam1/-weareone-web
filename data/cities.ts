import { City } from '@/types';

const city = (name: string, countryCode: string): City => ({
  id: `${countryCode}-${name.toLowerCase().replace(/\s+/g, '-')}`,
  name,
  countryCode,
});

/** Popular cities for the countries diaspora members most often live in. */
export const cities: City[] = [
  // United States
  ...['New York', 'Chicago', 'Washington', 'Boston', 'Los Angeles', 'Miami', 'Philadelphia', 'Seattle', 'Houston', 'San Francisco', 'New Jersey', 'Denver'].map((n) => city(n, 'US')),
  // Russia
  ...['Moskva', 'Sankt-Peterburg', 'Kazan', 'Novosibirsk', 'Yekaterinburg'].map((n) => city(n, 'RU')),
  // Turkey
  ...['Istanbul', 'Ankara', 'Izmir', 'Antalya', 'Bursa'].map((n) => city(n, 'TR')),
  // Germany
  ...['Berlin', 'Myunxen', 'Frankfurt', 'Gamburg', 'Kyoln', 'Shtutgart'].map((n) => city(n, 'DE')),
  // South Korea
  ...['Seul', 'Busan', 'Incheon', 'Daegu'].map((n) => city(n, 'KR')),
  // Kazakhstan
  ...['Almati', 'Astana', 'Shimkent'].map((n) => city(n, 'KZ')),
  // UAE
  ...['Dubay', 'Abu-Dabi', 'Sharja'].map((n) => city(n, 'AE')),
  // United Kingdom
  ...['London', 'Manchester', 'Birmingem'].map((n) => city(n, 'GB')),
  // Poland
  ...['Varshava', 'Krakov', 'Vrotslav'].map((n) => city(n, 'PL')),
  // Canada
  ...['Toronto', 'Vankuver', 'Monreal'].map((n) => city(n, 'CA')),
  // France
  ...['Parij', 'Lion', 'Marsel'].map((n) => city(n, 'FR')),
  // Uzbekistan
  ...['Toshkent', 'Samarqand', 'Buxoro', "Farg'ona", 'Andijon', 'Namangan'].map((n) => city(n, 'UZ')),
];

export function citiesOf(countryCode: string): City[] {
  return cities.filter((c) => c.countryCode === countryCode);
}
