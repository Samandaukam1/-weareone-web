import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Divider } from '@/components/common/Divider';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { SelectRow } from '@/components/forms/SelectRow';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { useToast } from '@/components/feedback/Toast';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';

export default function GroupSettingsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { showToast } = useToast();
  const [muted, setMuted] = useState(false);

  const loader = useCallback(() => communityService.getGroup(id ?? ''), [id]);
  const { data: group, loading, error, reload } = useAsyncData(loader);

  if (loading) {
    return (
      <Screen padded={false}>
        <ScreenHeader title={uz.groups.settings} />
        <LoadingState />
      </Screen>
    );
  }
  if (error || !group) {
    return (
      <Screen padded={false}>
        <ScreenHeader title={uz.groups.settings} />
        <ErrorState onRetry={reload} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.groups.settings} />
      <Screen scroll safeBottom>
        <AppText variant="sectionTitle" style={styles.sectionTitle}>
          {group.name}
        </AppText>
        <SelectRow
          label={uz.groups.visibility}
          icon="eye-outline"
          value={
            group.visibility === 'open'
              ? uz.groups.visibilityOpen
              : group.visibility === 'request'
                ? uz.groups.visibilityRequest
                : uz.groups.visibilityClosed
          }
        />
        <SelectRow
          label={uz.communities.mute}
          icon="notifications-off-outline"
          switchValue={muted}
          onSwitchChange={(value) => {
            setMuted(value);
            showToast(value ? uz.communities.mute : uz.settings.notifications);
          }}
        />
        <Divider gap="md" />
        <SelectRow
          label={uz.communities.invite}
          icon="person-add-outline"
          onPress={() => showToast(uz.actions.sharedToast, 'info')}
        />
        <SelectRow
          label={uz.common.share}
          icon="share-outline"
          onPress={() => showToast(uz.actions.sharedToast, 'info')}
        />
      </Screen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { marginTop: spacing.md, marginBottom: spacing.sm },
});
