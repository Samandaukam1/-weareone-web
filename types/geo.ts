/** ISO-3166-alpha-2 style code, e.g. "UZ", "US". */
export type CountryCode = string;
export type CountryRegion = 'africa' | 'americas' | 'asia' | 'europe' | 'middle-east' | 'oceania';

export interface Country {
  code: CountryCode;
  /** Uzbek display name (localizable later). */
  name: string;
  flag: string;
  region: CountryRegion;
  /** Marks countries surfaced in the "common" section of selectors. */
  common?: boolean;
}

export interface City {
  id: string;
  name: string;
  countryCode: CountryCode;
}

export interface Language {
  code: string;
  name: string;
}

export interface Profession {
  id: string;
  name: string;
}
