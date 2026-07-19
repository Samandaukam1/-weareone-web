import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJson, saveJson } from './storage';

/**
 * Lightweight interaction state: what the user saved, joined, follows,
 * hid, and which notifications are read. Persisted as plain id lists.
 */
interface ContentState {
  savedListingIds: string[];
  joinedCommunityIds: string[];
  joinedGroupIds: string[];
  requestedGroupIds: string[];
  followedUserIds: string[];
  attendingEventIds: string[];
  hiddenListingIds: string[];
  readNotificationIds: string[];
  contactRequestedUserIds: string[];
  toggleSaved: (id: string) => void;
  toggleJoinedCommunity: (id: string) => void;
  toggleJoinedGroup: (id: string) => void;
  toggleRequestedGroup: (id: string) => void;
  toggleFollowed: (id: string) => void;
  toggleAttending: (id: string) => void;
  hideListing: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (ids: string[]) => void;
  requestContact: (userId: string) => void;
}

const ContentContext = createContext<ContentState | null>(null);

const KEY = 'content';

interface PersistedContent {
  savedListingIds: string[];
  joinedCommunityIds: string[];
  joinedGroupIds: string[];
  requestedGroupIds: string[];
  followedUserIds: string[];
  attendingEventIds: string[];
  hiddenListingIds: string[];
  readNotificationIds: string[];
  contactRequestedUserIds: string[];
}

const EMPTY: PersistedContent = {
  savedListingIds: [],
  joinedCommunityIds: [],
  joinedGroupIds: [],
  requestedGroupIds: [],
  followedUserIds: [],
  attendingEventIds: [],
  hiddenListingIds: [],
  readNotificationIds: [],
  contactRequestedUserIds: [],
};

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

function add(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedContent>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    loadJson<PersistedContent>(KEY).then((saved) => {
      if (!cancelled && saved) setState({ ...EMPTY, ...saved });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const mutate = useCallback((fn: (prev: PersistedContent) => PersistedContent) => {
    setState((prev) => {
      const next = fn(prev);
      void saveJson(KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<ContentState>(
    () => ({
      ...state,
      toggleSaved: (id) => mutate((p) => ({ ...p, savedListingIds: toggle(p.savedListingIds, id) })),
      toggleJoinedCommunity: (id) =>
        mutate((p) => ({ ...p, joinedCommunityIds: toggle(p.joinedCommunityIds, id) })),
      toggleJoinedGroup: (id) =>
        mutate((p) => ({ ...p, joinedGroupIds: toggle(p.joinedGroupIds, id) })),
      toggleRequestedGroup: (id) =>
        mutate((p) => ({ ...p, requestedGroupIds: toggle(p.requestedGroupIds, id) })),
      toggleFollowed: (id) =>
        mutate((p) => ({ ...p, followedUserIds: toggle(p.followedUserIds, id) })),
      toggleAttending: (id) =>
        mutate((p) => ({ ...p, attendingEventIds: toggle(p.attendingEventIds, id) })),
      hideListing: (id) =>
        mutate((p) => ({ ...p, hiddenListingIds: add(p.hiddenListingIds, id) })),
      markNotificationRead: (id) =>
        mutate((p) => ({ ...p, readNotificationIds: add(p.readNotificationIds, id) })),
      markAllNotificationsRead: (ids) =>
        mutate((p) => ({
          ...p,
          readNotificationIds: ids.reduce((acc, id) => add(acc, id), p.readNotificationIds),
        })),
      requestContact: (userId) =>
        mutate((p) => ({
          ...p,
          contactRequestedUserIds: add(p.contactRequestedUserIds, userId),
        })),
    }),
    [state, mutate],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentState {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
