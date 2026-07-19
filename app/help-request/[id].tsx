import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/buttons/Button';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { PersonCard } from '@/components/cards/PersonCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useToast } from '@/components/feedback/Toast';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { helpService } from '@/services/helpService';
import { peopleService } from '@/services/peopleService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { getHelpRequestCategory } from '@/data/helpRequestCategories';
import { HelpRequest } from '@/types';

const STATUS: Record<HelpRequest['status'], string> = {
  open: uz.help.statusOpen,
  'in-progress': uz.help.statusInProgress,
  resolved: uz.help.statusResolved,
  expired: uz.listings.status.expired,
};

export default function HelpRequestDetailScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [responding, setResponding] = useState(false);
  const loader = useCallback(async () => {
    const request = await helpService.getHelpRequest(id ?? '');
    if (!request) return null;
    const category = getHelpRequestCategory(request.categoryId);
    const helpers = await peopleService.getHelpers(category?.relatedSkillIds ?? []);
    return { request, category, helpers };
  }, [id]);
  const { data, loading, error, reload } = useAsyncData(loader);

  if (loading) return <Screen padded={false}><ScreenHeader /><LoadingState /></Screen>;
  if (error || !data) return <Screen padded={false}><ScreenHeader /><ErrorState onRetry={reload} /></Screen>;

  const { request, category, helpers } = data;
  const respond = async () => {
    setResponding(true);
    await helpService.respond(request.id);
    setResponding(false);
    showToast(uz.help.respondedToast);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.help.title} />
      <Screen scroll safeBottom>
        <View style={styles.top}>
          <View style={styles.categoryIcon}>
            <Ionicons name={(category?.icon ?? 'help-circle-outline') as keyof typeof Ionicons.glyphMap} size={26} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <AppText variant="label" color="primary">{category?.name ?? uz.common.other}</AppText>
            <AppText variant="title">{request.title}</AppText>
          </View>
        </View>
        <View style={styles.meta}>
          <StatusBadge label={STATUS[request.status]} tone={request.status === 'resolved' ? 'success' : 'neutral'} />
          <AppText variant="caption" color="textSecondary">{request.city}</AppText>
          <AppText variant="caption" color="textSecondary">{request.responderCount} {uz.help.responders}</AppText>
        </View>
        <AppText color="textSecondary" style={styles.description}>{request.description}</AppText>
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={20} color={colors.warning} />
          <AppText variant="caption" color="textSecondary" style={styles.flex}>{uz.help.disclaimer}</AppText>
        </View>
        {request.status !== 'resolved' ? <Button label={uz.help.respond} onPress={respond} loading={responding} style={styles.respond} /> : null}

        <View style={styles.helpers}>
          <AppText variant="sectionTitle">{uz.help.suggestedHelpers}</AppText>
          {helpers.length === 0 ? (
            <EmptyState compact title={uz.people.emptyTitle} body={uz.people.emptyBody} />
          ) : helpers.map((person) => (
            <PersonCard key={person.id} person={person} onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })} />
          ))}
        </View>
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  top: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', marginTop: spacing.lg },
  categoryIcon: {
    width: spacing.huge,
    height: spacing.huge,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.md },
  description: { marginTop: spacing.lg },
  disclaimer: { flexDirection: 'row', gap: spacing.xs, padding: spacing.md, marginTop: spacing.lg, backgroundColor: colors.warningSoft, borderRadius: radius.md },
  respond: { marginTop: spacing.lg },
  helpers: { gap: spacing.xs, marginTop: spacing.xxl },
});
