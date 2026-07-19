# Weareone — Frontend Foundation HANDOFF

## Completion update — 2026-07-19

The continuation work recorded below is now complete. Listing creation/payment,
messaging, notifications, search, reporting, help requests, profile editors, saved
items, verification, and settings routes are implemented. Final validation passed:
`npx tsc --noEmit`, Expo Doctor 18/18, iOS export, route audit, and an offline Metro
server HTTP smoke test.

Continuation prompt for the next agent. The original master specification lives in
`AGENTS.md` (loaded via `CLAUDE.md`) — read it first; it defines the full product.
This file records exactly what is DONE and what REMAINS.

## Project state

- Expo SDK **54.0.36**, React Native 0.81.5, React 19.1, TypeScript strict, Expo Go compatible.
- Expo Router **6.0.24** installed and configured: `package.json` main = `expo-router/entry`,
  `app.json` has `scheme: "weareone"` + `expo-router` plugin. Old `App.tsx`/`index.ts` deleted.
- Path alias `@/*` → project root (tsconfig `paths`, no baseUrl).
- Installed packages: expo-router, react-native-safe-area-context, react-native-screens,
  expo-linking, expo-constants, @expo/vector-icons, @react-native-async-storage/async-storage.
  **Do not add more packages** — everything else is done with core RN APIs.
- `npx tsc --noEmit` was CLEAN at the last checkpoint (after the 5 tab screens).
  Screens created after that (community/*, group/*, person/[id], listing/[id]) have NOT been
  type-checked yet — **run `npx tsc --noEmit` first and fix anything before continuing.**

## Architecture conventions (MUST follow)

- ALL visible text comes from `constants/strings.ts` (`uz` object, `useStrings()` hook exists).
  Never hardcode UI strings. UI language: Uzbek Latin.
- ALL colors/spacing/radius/typography from `constants/theme.ts` tokens. No magic hex/numbers.
- Data loading: `useAsyncData(useCallback(loader, deps))` from `hooks/useAsyncData.ts` →
  gives `{ data, loading, error, reload }`. Always render loading (Skeleton/LoadingState),
  error (`ErrorState onRetry={reload}`), and empty (`EmptyState`) states.
- Services (`services/*.ts`) are typed mock adapters with simulated latency — screens never
  import mock arrays directly (except tiny helpers like `getUser`, `getCommunity` for sync lookups).
- State: `store/SessionContext` (auth gate: signIn/signUp/completeOnboarding/signOut, persisted),
  `store/OnboardingContext` (draft), `store/ProfileContext` (own profile + updaters),
  `store/ContentContext` (savedListingIds, joinedCommunityIds, joinedGroupIds, requestedGroupIds,
  followedUserIds, attendingEventIds, hiddenListingIds, readNotificationIds,
  contactRequestedUserIds + toggle functions; persisted via AsyncStorage).
- Toasts: `useToast().showToast(msg, 'success'|'error'|'info')` — provider already in root layout.
- Listing cards REQUIRE an action menu: use `useListingMenu()` from
  `components/menus/useListingMenu.tsx` → `{ openMenu, element }`; render `{element}` once per
  screen, pass `onOpenMenu={() => openMenu(listing)}`. It already handles save/share/author/hide/report.
- Screen pattern: `<Screen padded={false}><ScreenHeader title=… right=…/>…</Screen>` for detail
  screens; tabs use `useSafeAreaInsets` manually. Forms: `<Screen scroll keyboard safeBottom>`.
- Navigation: object form — `router.push({ pathname: '/person/[id]', params: { id } })`.
- Reports: `ReportSheet` (bottom sheet, full flow) with `targetType` + `targetId`.
- Confirm dialogs: `ConfirmDialog`. Action menus: `ActionSheet` (actions auto-close then run).
- TypeScript strict, no `any`, no dead buttons, every route must open.

## DONE (files created)

**Config**: package.json (main), app.json (scheme+plugin), tsconfig.json (paths, include).

**constants/**: colors.ts (light + prepared dark palette), typography.ts, spacing.ts, radius.ts,
shadows.ts, theme.ts (aggregate + icon/avatar/motion tokens), strings.ts (full uz dictionary).

**types/**: geo.ts, user.ts, community.ts, listing.ts, messaging.ts, misc.ts, index.ts
(all models from spec §28 incl. HelpRequest, Report, PaymentState, SearchFilter).

**data/**: countries.ts (60 countries, uz names, flags, common section + helpers),
cities.ts (citiesOf), languages.ts, professions.ts, skills.ts (full "yordam bera olaman"
catalogue + category labels), interests.ts, listingCategories.ts (full §18 catalogue +
otherCategorySections()), helpRequestCategories.ts (with relatedSkillIds),
mockUsers.ts (currentUser 'me' + 12 users + getUser), mockCommunities.ts (8 communities +
4 announcements + 5 events), mockGroups.ts (10 groups + groupCategories), mockListings.ts
(14 listings), mockMessages.ts (6 conversations + messages), mockNotifications.ts (10),
mockHelpRequests.ts (5).

**services/**: delay.ts, authService.ts (Supabase-ready interface), peopleService.ts,
communityService.ts (incl. getRecommended for onboarding), listingService.ts,
messagingService.ts (openConversationWith), reportService.ts, paymentService.ts
(1 USD membership/listing, PaymentService interface), notificationService.ts, helpService.ts.

**store/**: storage.ts, SessionContext.tsx, OnboardingContext.tsx, ProfileContext.tsx,
ContentContext.tsx. **hooks/**: useAsyncData.ts. **utils/**: format.ts (initials, formatDate,
formatMonthYear, formatTime, relativeDay, formatPrice, formatCount), validation.ts, ids.ts.

**components/**:
- common/: AppText, Screen, Avatar (initials+online dot), VerifiedBadge (priority system +
  topVerification), StatusBadge, SectionHeader, Divider, Chip
- buttons/: Button (primary/secondary/outline/ghost/danger + loading), IconButton (+badge)
- forms/: TextField (label/error/secure toggle/multiline), SearchBar (+button mode), Checkbox,
  SelectRow (value/chevron/switch/check variants), CountrySelectList (search+common+all+empty)
- feedback/: Toast (provider+hook), EmptyState, ErrorState, LoadingState+Skeleton+ListSkeleton,
  SheetModal (bottom sheet), ActionSheet, ConfirmDialog, ReportSheet (full flow), OfflineBanner
- cards/: PersonCard (card+row), CommunityCard, GroupCard, ListingCard (tile+row, long-press +
  3-dot), EventCard, AnnouncementCard, HelpRequestCard, ConversationRow, NotificationRow
- navigation/: ScreenHeader, ProgressHeader
- menus/: useListingMenu.tsx
- onboarding/: StepScreen (TOTAL_ONBOARDING_STEPS = 10)

**app/ routes DONE**:
- _layout.tsx (all providers + Stack), index.tsx (splash + session redirect)
- (public)/: _layout, welcome, sign-up (full validation+terms), sign-in, forgot-password
- (onboarding)/: _layout, origin-country, residence-country, residence-city (search+custom city),
  languages, profession, help-skills (MANDATORY ≥1 + custom skills), interests (skippable),
  profile-photo (avatar color picker, skippable), community-recommendation (uses
  getRecommended + join toggles), completion (applies draft → profile + content, completes session)
- (tabs)/: _layout (5 tabs), index (full home dashboard: header w/ badges, search button, quick
  actions, community banner, announcements, people carousel, helpers, listings carousel, groups,
  events, new members, saved preview), communities (search + joined/discover), people (search +
  6 filter chips), listings (primary category tiles + FAB + search), profile (own profile)
- community/[id]/: index (detail + menu + report), members, rules, announcements, events (attend toggle)
- group/[id]/: index (join/request logic + menu + report + admin), members, settings
- group/create.tsx (form + validation + toast)
- person/[id].tsx (full public profile: actions, skills w/ badges, experience, social links w/
  visibility masking, listings, follow/contact-request/block/report)
- listing/[id].tsx (gallery, price, meta, location box, author, contact buttons, related, menus)

## REMAINING WORK (historical checklist — completed)

1. **Run `npx tsc --noEmit`** — fix any errors in the untested screens listed above.

2. **Listing creation flow**:
   - `app/listing/create.tsx` — category (accept `categoryId` param from category picker; show
     4 primary + link to catalogue), image placeholder adder (imageCount), title, description,
     price + negotiable switch, city, contact methods (chat/phone/telegram checkboxes),
     validation per `uz.listings.create.*`, submit → `listingService.submitListing` →
     `router.push('/listing/payment')`.
   - `app/listing/payment.tsx` — payment placeholder via `paymentService` (getSummary('listing'),
     pay()), show summary card (1 USD), processing state, demo note `uz.payment.demoNote`,
     success → `router.replace('/listing/success')`; include failed/pending mock states if simple.
   - `app/listing/success.tsx` — success screen (`uz.listings.create.successTitle/Body`),
     moderation note, CTA back to `/(tabs)/listings`.
   - `app/listing/category.tsx` — "Boshqa" catalogue grouped via `otherCategorySections()`,
     rows with Ionicons; if `purpose=create` param → select returns category to create flow
     (push `/listing/create?categoryId=X`); otherwise browsing: tapping a category shows that
     category's listings (client-filter `listingService.getListings()` by categoryId) inline or
     on the same screen below — NO dead taps. Note: `(tabs)/listings.tsx` currently pushes
     `/listing/category` when "Boshqa" tile is tapped.

3. **Messaging**:
   - `app/messages/index.tsx` — conversations list: `messagingService.getConversations()`,
     resolve private-chat titles via `getUser(peerUserId)`, last message text via
     `getMessagesFor(conv.id)` (last item), `ConversationRow`, search filter, empty state.
   - `app/chat/[id].tsx` — header (peer name/online or group title), messages via
     `messagingService.getMessages`, bubbles (mine = primary bg right, theirs = surface left),
     timestamps + read status icons, composer (TextField-like input + send), optimistic append
     via `sendMessage`, attachment "+" opens ActionSheet with placeholders (rasm/fayl/joylashuv/
     ovozli — `uz.messages.attach*`), long-press message → ActionSheet (reply → shows reply bar
     above composer; report → ReportSheet targetType 'message'), header menu: block (ConfirmDialog)
     + report. Keyboard-safe (KeyboardAvoidingView).

4. **Notifications**: `app/notifications/index.tsx` — category chips from
   `uz.notifications.categories` (hammasi/community/messages/listings/groups/verification/system),
   `notificationService.getNotifications()`, read state = mock `n.read` OR
   `readNotificationIds.includes(n.id)`; tap → `markNotificationRead(n.id)` +
   `router.push(n.targetPath)` if set; "Mark all read" button → `markAllNotificationsRead(ids)`;
   empty state; link row to settings.

5. **Search**: `app/search/index.tsx` — autofocus SearchBar, recent searches (component state ok),
   suggested/trending chips, result tabs (Odamlar/Hamjamiyatlar/Guruhlar/E'lonlar) using
   `peopleService.searchPeople`, `communityService.getCommunities` (client filter),
   `communityService.getGroups` (client filter), `listingService.searchListings`; debounce simple
   (setTimeout ok); empty state per tab. `app/search/filters.tsx` — filter form (country via
   CountrySelectList or SelectRows, city TextField, verified-only Switch, available-now Switch,
   category chips), "Qo'llash" → back + toast, "Tozalash". Mock only — no need to actually wire
   into results.

6. **Report standalone**: `app/report/index.tsx` — full-screen version of the report flow
   (accept `targetType`+`targetId` params, default 'listing'; reuse reasons from
   `uz.report.reasons`, submit via `reportService`, success state). Keeps route from spec §8 alive.

7. **Help requests**: `app/help-request/index.tsx` (list via `helpService.getHelpRequests()`,
   HelpRequestCard, FAB or header + button → create); `app/help-request/create.tsx` (category
   grid from `helpRequestCategories`, title, description, city default = profile.currentCity,
   urgency selector (3 chips), audience selector (public/community), submit via
   `helpService.submitHelpRequest` → toast + back; disclaimer `uz.help.disclaimer` visible);
   `app/help-request/[id].tsx` (detail + status badge + suggested helpers via
   `peopleService.getHelpers(category.relatedSkillIds)` + PersonCard rows + "Yordam beraman"
   button → `helpService.respond` + toast). NOTE: home quick action already links to
   `/help-request/create` — this route MUST exist.

8. **Profile editors**:
   - `app/profile/edit.tsx` — fullName, username, bio (multiline), profession, workplace,
     education TextFields + availability selector (3 SelectRows) → `updateProfile` + toast.
   - `app/profile/social-links.tsx` — list current `profile.socialLinks` with platform icon +
     visibility label, delete (X), add flow: platform chips (telegram/instagram/linkedin/facebook/
     tiktok/youtube/whatsapp/website/email/phone), value TextField, visibility SelectRows
     (5 options from `uz.profile.visibility`), save via `setSocialLinks` + toast; empty state.
   - `app/profile/help-skills.tsx` — same catalogue UI as onboarding step (chips by category +
     custom add) editing `profile.helpSkills` via `setHelpSkills`; per-skill editing: tapping a
     selected skill opens SheetModal with description TextField + remote/inPerson/paid switches;
     also availability status selector at top (`setAvailability`); save + toast.
   - `app/profile/verification.tsx` — why-verification copy (`uz.verification.*`), status rows for
     email/phone/identity/professional/business from `profile.verifications` (statuses:
     verified/pending/none), action buttons flip 'none'→'pending' via `updateProfile` on
     verifications array + toast, mock document upload row (dashed border), privacy note.
   - `app/profile/saved.tsx` — savedListingIds → `listingService.getListings()` filter,
     ListingCard rows + useListingMenu, empty state (`uz.saved.*`).
   - `app/profile/settings.tsx` — full §25 settings: sections (Hisob/Maxfiylik/Bildirishnomalar/
     Ko'rinish/Til/Xavfsizlik/Huquqiy/Ilova haqida) with SelectRow groups; switches store local
     state (mock); theme/language rows show "tez orada" values; verification row →
     /profile/verification; membership payment row optional → can reuse payment placeholder
     inline or SheetModal via paymentService('membership'); "Chiqish" (destructive SelectRow) →
     ConfirmDialog → `useSession().signOut()` + `router.replace('/(public)/welcome')`;
     version row ("1.0.0").

9. **QA (spec §37–38)**:
   - `npx tsc --noEmit` → zero errors.
   - `npx expo-doctor` → resolve real issues.
   - `npx expo start` (background) → confirm bundler starts; ideally `npx expo export --platform ios`
     to catch bundle-time import errors.
   - Route integrity: every `router.push` target exists; grep for `router.push(` and verify.
   - Verify: onboarding chain order origin-country → residence-country → residence-city →
     languages → profession → help-skills → interests → profile-photo →
     community-recommendation → completion; tabs all open; long-press + 3-dot menu on listings;
     report flow; profile editors save.

10. **Final report** — use EXACTLY the 11-section format from AGENTS.md §39 (Project audit /
    Architecture / Screens / Components / Files created / Files modified / Packages / Commands /
    Validation results / Remaining limitations / Recommended next phase). Be honest about
    what was not run/verified.

## Known nits to keep in mind

- `(tabs)/listings.tsx` "Boshqa" tile both sets local filter AND pushes `/listing/category` —
  make sure that UX ends up coherent when you build category.tsx.
- `ScreenHeader` back fallback goes to `/`; fine for deep links.
- Dark mode: `darkColors` exists in constants/colors.ts but is intentionally NOT wired — leave it.
- Do NOT add i18n libs, gesture-handler, reanimated, or any native-only packages.
