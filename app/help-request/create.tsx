import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { useToast } from '@/components/feedback/Toast';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { iconColorFor } from '@/utils/color';
import { helpRequestCategories } from '@/data/helpRequestCategories';
import { helpService } from '@/services/helpService';
import { useProfile } from '@/store/ProfileContext';
import { HelpUrgency } from '@/types';

const URGENCY: HelpUrgency[] = ['urgent', 'soon', 'flexible'];
const URGENCY_LABEL: Record<HelpUrgency, string> = {
  urgent: uz.help.urgencyUrgent,
  soon: uz.help.urgencySoon,
  flexible: uz.help.urgencyFlexible,
};

export default function CreateHelpRequestScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { profile } = useProfile();
  const { showToast } = useToast();
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState(profile.currentCity);
  const [urgency, setUrgency] = useState<HelpUrgency>('soon');
  const [communityOnly, setCommunityOnly] = useState(false);
  const [errors, setErrors] = useState<{ category?: string; title?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!categoryId) next.category = uz.help.categoryRequired;
    if (!title.trim()) next.title = uz.help.titleRequired;
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSubmitting(true);
    const result = await helpService.submitHelpRequest({
      categoryId,
      title: title.trim(),
      description: description.trim(),
      city: city.trim() || profile.currentCity,
      urgency,
      communityOnly,
    });
    setSubmitting(false);
    if (result.ok) {
      showToast(uz.help.successToast);
      router.replace({ pathname: '/help-request/[id]', params: { id: result.requestId } });
    }
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.help.newRequest} />
      <Screen scroll keyboard safeBottom>
        <AppText variant="label" color="textSecondary" style={styles.label}>{uz.help.category}</AppText>
        <View style={styles.categories}>
          {helpRequestCategories.map((category) => (
            <Pressable
              key={category.id}
              onPress={() => {
                setCategoryId(category.id);
                setErrors((current) => ({ ...current, category: undefined }));
              }}
              accessibilityRole="button"
              accessibilityLabel={category.name}
              accessibilityState={{ selected: categoryId === category.id }}
              style={({ pressed }) => [
                styles.category,
                categoryId === category.id ? styles.categorySelected : null,
                pressed ? styles.pressed : null,
              ]}
            >
              <Ionicons name={category.icon as keyof typeof Ionicons.glyphMap} size={22} color={iconColorFor(category.icon)} />
              <AppText variant="caption" align="center" numberOfLines={2}>{category.name}</AppText>
            </Pressable>
          ))}
        </View>
        {errors.category ? <AppText variant="caption" color="error">{errors.category}</AppText> : null}

        <View style={styles.form}>
          <TextField
            label={uz.help.requestTitle}
            placeholder={uz.help.titlePlaceholder}
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              setErrors((current) => ({ ...current, title: undefined }));
            }}
            error={errors.title}
          />
          <TextField
            label={uz.help.description}
            placeholder={uz.help.descriptionPlaceholder}
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <TextField label={uz.listings.create.city} value={city} onChangeText={setCity} />
        </View>

        <AppText variant="label" color="textSecondary" style={styles.label}>{uz.help.urgency}</AppText>
        <View style={styles.chips}>
          {URGENCY.map((item) => <Chip key={item} label={URGENCY_LABEL[item]} selected={urgency === item} onPress={() => setUrgency(item)} />)}
        </View>

        <AppText variant="label" color="textSecondary" style={styles.label}>{uz.help.audience}</AppText>
        <SelectRow label={uz.help.audiencePublic} onPress={() => setCommunityOnly(false)} selected={!communityOnly} />
        <SelectRow label={uz.help.audienceCommunity} onPress={() => setCommunityOnly(true)} selected={communityOnly} />

        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={20} color={colors.warning} />
          <AppText variant="caption" color="textSecondary" style={styles.flex}>{uz.help.disclaimer}</AppText>
        </View>
        <Button label={uz.help.submit} onPress={submit} loading={submitting} style={styles.submit} />
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  label: { marginTop: spacing.lg, marginBottom: spacing.xs },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  category: {
    width: '31%',
    minHeight: spacing.giant + spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    padding: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  categorySelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  pressed: { opacity: 0.75 },
  form: { marginTop: spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  disclaimer: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.md,
    marginTop: spacing.lg,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
  },
  flex: { flex: 1 },
  submit: { marginTop: spacing.xl },
});
