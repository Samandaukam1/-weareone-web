import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActionSheet, SheetAction } from '@/components/feedback/ActionSheet';
import { ReportSheet } from '@/components/feedback/ReportSheet';
import { uz } from '@/constants/strings';
import { Listing } from '@/types';
import { useContent } from '@/store/ContentContext';
import { useToast } from '@/components/feedback/Toast';

/**
 * Shared listing action menu: one hook powers both the three-dot button and
 * long-press on every listing card. Returns `openMenu` and the element to
 * render once per screen.
 */
export function useListingMenu() {
  const router = useRouter();
  const { savedListingIds, toggleSaved, hideListing } = useContent();
  const { showToast } = useToast();
  const [menuListing, setMenuListing] = useState<Listing | null>(null);
  const [reportListingId, setReportListingId] = useState<string | null>(null);

  const openMenu = useCallback((listing: Listing) => setMenuListing(listing), []);

  const actions: SheetAction[] = menuListing
    ? [
        {
          key: 'save',
          label: savedListingIds.includes(menuListing.id) ? uz.actions.unsaveItem : uz.actions.saveItem,
          icon: savedListingIds.includes(menuListing.id) ? 'bookmark' : 'bookmark-outline',
          onPress: () => {
            toggleSaved(menuListing.id);
            showToast(
              savedListingIds.includes(menuListing.id) ? uz.listings.unsave : uz.listings.saved,
            );
          },
        },
        {
          key: 'share',
          label: uz.actions.shareItem,
          icon: 'share-outline',
          onPress: () => showToast(uz.actions.sharedToast, 'info'),
        },
        {
          key: 'author',
          label: uz.actions.viewAuthor,
          icon: 'person-outline',
          onPress: () => router.push({ pathname: '/person/[id]', params: { id: menuListing.authorId } }),
        },
        {
          key: 'hide',
          label: uz.actions.hideItem,
          icon: 'eye-off-outline',
          onPress: () => {
            hideListing(menuListing.id);
            showToast(uz.actions.hiddenToast, 'info');
          },
        },
        {
          key: 'report',
          label: uz.actions.reportItem,
          icon: 'flag-outline',
          destructive: true,
          onPress: () => setReportListingId(menuListing.id),
        },
      ]
    : [];

  const element = (
    <>
      <ActionSheet
        visible={menuListing !== null}
        onClose={() => setMenuListing(null)}
        title={menuListing?.title}
        actions={actions}
      />
      <ReportSheet
        visible={reportListingId !== null}
        onClose={() => setReportListingId(null)}
        targetType="listing"
        targetId={reportListingId ?? ''}
      />
    </>
  );

  return { openMenu, element };
}
