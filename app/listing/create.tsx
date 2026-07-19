import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { Checkbox } from '@/components/forms/Checkbox';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { getListingCategory, listingCategories } from '@/data/listingCategories';
import { listingService } from '@/services/listingService';
import { useProfile } from '@/store/ProfileContext';
import { ListingContactMethod, ListingDraft, ListingPrimaryCategory } from '@/types';

const PRIMARY: ListingPrimaryCategory[] = ['job', 'housing', 'vehicle', 'other'];

const PRIMARY_LABELS: Record<ListingPrimaryCategory, string> = {
  job: uz.listings.job,
  housing: uz.listings.housing,
  vehicle: uz.listings.vehicle,
  other: uz.listings.other,
};

const PRIMARY_ICONS: Record<ListingPrimaryCategory, keyof typeof Ionicons.glyphMap> = {
  job: 'briefcase-outline',
  housing: 'home-outline',
  vehicle: 'car-outline',
  other: 'apps-outline',
};

type FormErrors = Partial<Record<'category' | 'title' | 'description' | 'city' | 'contact', string>>;

export default function CreateListingScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const params = useLocalSearchParams<{ categoryId?: string }>();
  const { profile } = useProfile();
  const initialCategory = typeof params.categoryId === 'string' ? getListingCategory(params.categoryId) : undefined;
  const [categoryId, setCategoryId] = useState(initialCategory?.id ?? '');
  const [primaryCategory, setPrimaryCategory] = useState<ListingPrimaryCategory | undefined>(
    initialCategory?.primary,
  );
  const [imageCount, setImageCount] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [city, setCity] = useState(profile.currentCity);
  const [contactMethods, setContactMethods] = useState<ListingContactMethod[]>(['chat']);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedCategory = useMemo(() => getListingCategory(categoryId), [categoryId]);

  const choosePrimary = (primary: ListingPrimaryCategory) => {
    if (primary === 'other') {
      router.push({ pathname: '/listing/category', params: { purpose: 'create' } });
      return;
    }
    const category = listingCategories.find((item) => item.id === primary);
    setCategoryId(category?.id ?? primary);
    setPrimaryCategory(primary);
    setErrors((current) => ({ ...current, category: undefined }));
  };

  const toggleContact = (method: ListingContactMethod) => {
    setContactMethods((current) =>
      current.includes(method) ? current.filter((item) => item !== method) : [...current, method],
    );
    setErrors((current) => ({ ...current, contact: undefined }));
  };

  const submit = async () => {
    const nextErrors: FormErrors = {};
    if (!categoryId || !primaryCategory) nextErrors.category = uz.listings.create.categoryRequired;
    if (!title.trim()) nextErrors.title = uz.listings.create.titleRequired;
    if (!description.trim()) nextErrors.description = uz.listings.create.descriptionRequired;
    if (!city.trim()) nextErrors.city = uz.listings.create.cityRequired;
    if (contactMethods.length === 0) nextErrors.contact = uz.listings.create.contactRequired;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const draft: ListingDraft = {
      categoryId,
      primaryCategory,
      title: title.trim(),
      description: description.trim(),
      price: price.trim(),
      currency: 'USD',
      negotiable,
      city: city.trim(),
      contactMethods,
      imageCount,
    };
    setSubmitting(true);
    const result = await listingService.submitListing(draft);
    setSubmitting(false);
    if (result.ok) router.push('/listing/payment');
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.listings.create.title} />
      <Screen scroll keyboard safeBottom>
        <AppText variant="label" color="textSecondary" style={styles.label}>
          {uz.listings.create.selectCategory}
        </AppText>
        <View style={styles.primaryGrid}>
          {PRIMARY.map((primary) => (
            <Pressable
              key={primary}
              onPress={() => choosePrimary(primary)}
              accessibilityRole="button"
              accessibilityLabel={PRIMARY_LABELS[primary]}
              accessibilityState={{ selected: primaryCategory === primary }}
              style={({ pressed }) => [
                styles.primaryItem,
                primaryCategory === primary ? styles.primarySelected : null,
                pressed ? styles.pressed : null,
              ]}
            >
              <Ionicons
                name={PRIMARY_ICONS[primary]}
                size={24}
                color={primaryCategory === primary ? colors.primary : colors.textSecondary}
              />
              <AppText variant="bodyMedium">{PRIMARY_LABELS[primary]}</AppText>
            </Pressable>
          ))}
        </View>
        <SelectRow
          label={uz.listings.chooseFromCatalogue}
          value={selectedCategory?.section ? selectedCategory.name : undefined}
          icon="list-outline"
          onPress={() => router.push({ pathname: '/listing/category', params: { purpose: 'create' } })}
        />
        {errors.category ? <AppText variant="caption" color="error">{errors.category}</AppText> : null}

        <AppText variant="label" color="textSecondary" style={styles.label}>
          {uz.listings.create.addPhotos}
        </AppText>
        <Pressable
          onPress={() => setImageCount((count) => Math.min(count + 1, 5))}
          disabled={imageCount >= 5}
          accessibilityRole="button"
          accessibilityLabel={uz.listings.create.addPhotosHint}
          style={({ pressed }) => [styles.photoAdder, pressed ? styles.pressed : null]}
        >
          <Ionicons name="images-outline" size={28} color={colors.primary} />
          <View style={styles.photoText}>
            <AppText variant="bodyMedium">
              {imageCount > 0 ? uz.listings.create.photosCount(imageCount) : uz.listings.create.addPhotosHint}
            </AppText>
            <AppText variant="caption" color="textSecondary">{uz.listings.create.photosLimit}</AppText>
          </View>
          <Ionicons name="add-circle" size={24} color={colors.primary} />
        </Pressable>

        <View style={styles.form}>
          <TextField
            label={uz.listings.create.listingTitle}
            placeholder={uz.listings.create.titlePlaceholder}
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              setErrors((current) => ({ ...current, title: undefined }));
            }}
            error={errors.title}
          />
          <TextField
            label={uz.listings.create.description}
            placeholder={uz.listings.create.descriptionPlaceholder}
            value={description}
            onChangeText={(value) => {
              setDescription(value);
              setErrors((current) => ({ ...current, description: undefined }));
            }}
            multiline
            error={errors.description}
          />
          <TextField
            label={uz.listings.create.price}
            placeholder={uz.listings.create.pricePlaceholder}
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
          />
          <AppText variant="caption" color="textMuted" style={styles.hint}>
            {uz.listings.create.priceHint}
          </AppText>
          <SelectRow
            label={uz.listings.create.negotiable}
            switchValue={negotiable}
            onSwitchChange={setNegotiable}
          />
          <TextField
            label={uz.listings.create.city}
            value={city}
            onChangeText={(value) => {
              setCity(value);
              setErrors((current) => ({ ...current, city: undefined }));
            }}
            error={errors.city}
          />
        </View>

        <AppText variant="label" color="textSecondary" style={styles.label}>
          {uz.listings.create.contactMethod}
        </AppText>
        <Checkbox
          checked={contactMethods.includes('chat')}
          onToggle={() => toggleContact('chat')}
          accessibilityLabel={uz.listings.create.contactChat}
        >
          <AppText>{uz.listings.create.contactChat}</AppText>
        </Checkbox>
        <Checkbox
          checked={contactMethods.includes('phone')}
          onToggle={() => toggleContact('phone')}
          accessibilityLabel={uz.listings.create.contactPhone}
        >
          <AppText>{uz.listings.create.contactPhone}</AppText>
        </Checkbox>
        <Checkbox
          checked={contactMethods.includes('telegram')}
          onToggle={() => toggleContact('telegram')}
          accessibilityLabel={uz.listings.create.contactTelegram}
        >
          <AppText>{uz.listings.create.contactTelegram}</AppText>
        </Checkbox>
        {errors.contact ? <AppText variant="caption" color="error">{errors.contact}</AppText> : null}

        <Button
          label={uz.listings.create.submit}
          onPress={submit}
          loading={submitting}
          style={styles.submit}
        />
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  label: { marginTop: spacing.md, marginBottom: spacing.xs },
  primaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  primaryItem: {
    width: '48%',
    minHeight: spacing.giant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  primarySelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  pressed: { opacity: 0.75 },
  photoAdder: {
    minHeight: spacing.giant + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  photoText: { flex: 1 },
  form: { marginTop: spacing.lg },
  hint: { marginTop: -spacing.sm, marginBottom: spacing.sm },
  submit: { marginTop: spacing.xl },
});
