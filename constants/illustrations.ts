import { ImageSourcePropType } from 'react-native';

/** Central registry of verified PNG assets. No SVG transformer is required. */
export const illustrations = {
  logoMark: require('../assets/brand/logo/weareone-logo-mark.png') as ImageSourcePropType,
  logoHorizontal: require('../assets/brand/logo/weareone-logo-horizontal.png') as ImageSourcePropType,
  appIcon: require('../assets/brand/app-icon/weareone-app-icon-1024.png') as ImageSourcePropType,
  globalCommunity: require('../assets/previews/01-global-community-preview.png') as ImageSourcePropType,
  findYourPeople: require('../assets/previews/02-find-your-people-preview.png') as ImageSourcePropType,
  originCountry: require('../assets/previews/03-where-are-you-from-preview.png') as ImageSourcePropType,
  residenceCountry: require('../assets/previews/04-where-do-you-live-preview.png') as ImageSourcePropType,
  countryTransition: require('../assets/previews/05-country-to-country-preview.png') as ImageSourcePropType,
  recommendation: require('../assets/previews/06-community-recommendation-preview.png') as ImageSourcePropType,
  joinCommunity: require('../assets/previews/07-join-community-preview.png') as ImageSourcePropType,
  welcomeAbroad: require('../assets/previews/08-welcome-abroad-preview.png') as ImageSourcePropType,
  newFriendship: require('../assets/previews/09-new-friendship-preview.png') as ImageSourcePropType,
  communityChat: require('../assets/previews/10-community-chat-preview.png') as ImageSourcePropType,
  localEvents: require('../assets/previews/11-local-events-preview.png') as ImageSourcePropType,
  askForHelp: require('../assets/previews/12-ask-for-help-preview.png') as ImageSourcePropType,
  housingSupport: require('../assets/previews/13-housing-support-preview.png') as ImageSourcePropType,
  jobOpportunities: require('../assets/previews/14-job-opportunities-preview.png') as ImageSourcePropType,
  studyAbroad: require('../assets/previews/15-study-abroad-preview.png') as ImageSourcePropType,
  shareCulture: require('../assets/previews/16-share-culture-preview.png') as ImageSourcePropType,
  languageExchange: require('../assets/previews/17-language-exchange-preview.png') as ImageSourcePropType,
  verifiedProfile: require('../assets/previews/18-verified-profile-preview.png') as ImageSourcePropType,
  emptyCommunity: require('../assets/previews/19-empty-community-state-preview.png') as ImageSourcePropType,
  weAreOne: require('../assets/previews/20-we-are-one-preview.png') as ImageSourcePropType,
} as const;
