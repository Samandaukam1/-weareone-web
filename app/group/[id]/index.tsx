import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/buttons/Button';
import { IconButton } from '@/components/buttons/IconButton';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { SelectRow } from '@/components/forms/SelectRow';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ActionSheet } from '@/components/feedback/ActionSheet';
import { ReportSheet } from '@/components/feedback/ReportSheet';
import { useToast } from '@/components/feedback/Toast';
import { spacing, radius, screenPadding } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { formatCount, initials } from '@/utils/format';
import { getUser } from '@/data/mockUsers';

export default function GroupDetailScreen() {
  const { colors } = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    joinedGroupIds,
    toggleJoinedGroup,
    requestedGroupIds,
    toggleRequestedGroup,
  } = useContent();
  const { showToast } = useToast();
  const [menuVisible, setMenuVisible] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);

  const loader = useCallback(() => communityService.getGroup(id ?? ''), [id]);
  const { data: group, loading, error, reload } = useAsyncData(loader);

  if (loading) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <LoadingState />
      </Screen>
    );
  }
  if (error || !group) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <ErrorState onRetry={reload} />
      </Screen>
    );
  }

  const joined = joinedGroupIds.includes(group.id);
  const requested = requestedGroupIds.includes(group.id);
  const admin = getUser(group.adminIds[0] ?? '');

  const joinAction = () => {
    if (joined) {
      toggleJoinedGroup(group.id);
      showToast(uz.groups.leave);
      return;
    }
    if (group.visibility === 'request') {
      toggleRequestedGroup(group.id);
      showToast(requested ? uz.groups.requestJoin : uz.groups.requested);
      return;
    }
    toggleJoinedGroup(group.id);
    showToast(uz.communities.joinedToast);
  };

  const joinLabel = joined
    ? uz.groups.joined
    : group.visibility === 'request'
      ? requested
        ? uz.groups.requested
        : uz.groups.requestJoin
      : uz.groups.join;

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={group.name}
        right={
          <IconButton icon="ellipsis-horizontal" onPress={() => setMenuVisible(true)} accessibilityLabel="Menyu" />
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={[styles.groupBadge, { backgroundColor: group.coverColor }]}>
            <AppText style={styles.groupBadgeText}>{initials(group.name)}</AppText>
          </View>
          <AppText variant="title" align="center">
            {group.name}
          </AppText>
          <AppText variant="caption" color="textSecondary" align="center">
            {group.category} · {formatCount(group.memberCount)} {uz.common.members}
            {group.city ? ` · ${group.city}` : ''}
          </AppText>
          <StatusBadge
            label={
              group.visibility === 'open'
                ? uz.groups.visibilityOpen
                : group.visibility === 'request'
                  ? uz.groups.visibilityRequest
                  : uz.groups.visibilityClosed
            }
            tone={group.visibility === 'open' ? 'success' : 'neutral'}
          />
        </View>

        <View style={styles.padded}>
          <AppText variant="body" color="textSecondary" style={styles.description}>
            {group.description}
          </AppText>

          <Button
            label={joinLabel}
            onPress={joinAction}
            variant={joined || requested ? 'secondary' : 'primary'}
            icon={joined ? 'checkmark' : requested ? 'time-outline' : undefined}
            style={styles.joinButton}
          />

          <SelectRow
            label={uz.groups.members}
            icon="people-outline"
            onPress={() => router.push({ pathname: '/group/[id]/members', params: { id: group.id } })}
          />
          <SelectRow
            label={uz.messages.title}
            icon="chatbubbles-outline"
            onPress={() => router.push({ pathname: '/chat/[id]', params: { id: 'conv3' } })}
          />
          <SelectRow
            label={uz.groups.settings}
            icon="settings-outline"
            onPress={() => router.push({ pathname: '/group/[id]/settings', params: { id: group.id } })}
          />

          {/* Rules */}
          {group.rules.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.communities.rules}
              </AppText>
              {group.rules.map((rule, i) => (
                <View key={i} style={styles.ruleRow}>
                  <Ionicons name="checkmark-circle-outline" size={18} color={colors.primary} />
                  <AppText variant="body" color="textSecondary" style={styles.ruleText}>
                    {rule}
                  </AppText>
                </View>
              ))}
            </View>
          ) : null}

          {/* Admin */}
          {admin ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.communities.moderators}
              </AppText>
              <SelectRow
                label={admin.fullName}
                description={admin.profession}
                icon="person-circle-outline"
                onPress={() => router.push({ pathname: '/person/[id]', params: { id: admin.id } })}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title={group.name}
        actions={[
          {
            key: 'invite',
            label: uz.communities.invite,
            icon: 'person-add-outline',
            onPress: () => showToast(uz.actions.sharedToast, 'info'),
          },
          {
            key: 'share',
            label: uz.common.share,
            icon: 'share-outline',
            onPress: () => showToast(uz.actions.sharedToast, 'info'),
          },
          ...(joined
            ? [
                {
                  key: 'leave',
                  label: uz.groups.leave,
                  icon: 'exit-outline' as const,
                  onPress: () => {
                    toggleJoinedGroup(group.id);
                    showToast(uz.groups.leave);
                  },
                },
              ]
            : []),
          {
            key: 'report',
            label: uz.common.report,
            icon: 'flag-outline',
            destructive: true,
            onPress: () => setReportVisible(true),
          },
        ]}
      />
      <ReportSheet
        visible={reportVisible}
        onClose={() => setReportVisible(false)}
        targetType="group"
        targetId={group.id}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.giant },
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.lg },
  groupBadge: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  groupBadgeText: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  padded: { paddingHorizontal: screenPadding },
  description: { marginBottom: spacing.md },
  joinButton: { marginBottom: spacing.md },
  section: { marginTop: spacing.lg },
  sectionTitle: { marginBottom: spacing.sm },
  ruleRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  ruleText: { flex: 1 },
});
