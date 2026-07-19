import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { useToast } from '@/components/feedback/Toast';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { groupCategories } from '@/data/mockGroups';
import { GroupVisibility } from '@/types';
import { simulateNetwork } from '@/services/delay';
import { useProfile } from '@/store/ProfileContext';

export default function CreateGroupScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [city, setCity] = useState(profile.currentCity);
  const [visibility, setVisibility] = useState<GroupVisibility>('open');
  const [errors, setErrors] = useState<{ name?: string; category?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = uz.groups.nameRequired;
    if (!category) next.category = uz.groups.categoryRequired;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    await simulateNetwork(800);
    setSubmitting(false);
    showToast(uz.groups.createdToast);
    router.back();
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.groups.create} />
      <Screen scroll keyboard safeBottom>
        <View style={styles.form}>
          <TextField
            label={uz.groups.name}
            placeholder={uz.groups.namePlaceholder}
            value={name}
            onChangeText={setName}
            error={errors.name}
          />
          <TextField
            label={uz.groups.description}
            placeholder={uz.groups.descriptionPlaceholder}
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <TextField label={uz.groups.city} value={city} onChangeText={setCity} />

          <AppText variant="label" color="textSecondary" style={styles.label}>
            {uz.groups.category}
          </AppText>
          <View style={styles.chips}>
            {groupCategories.map((cat) => (
              <Chip key={cat} label={cat} selected={category === cat} onPress={() => setCategory(cat)} />
            ))}
          </View>
          {errors.category ? (
            <AppText variant="caption" color="error" style={styles.error}>
              {errors.category}
            </AppText>
          ) : null}

          <AppText variant="label" color="textSecondary" style={styles.label}>
            {uz.groups.visibility}
          </AppText>
          <SelectRow
            label={uz.groups.visibilityOpen}
            onPress={() => setVisibility('open')}
            selected={visibility === 'open'}
          />
          <SelectRow
            label={uz.groups.visibilityRequest}
            onPress={() => setVisibility('request')}
            selected={visibility === 'request'}
          />
          <SelectRow
            label={uz.groups.visibilityClosed}
            onPress={() => setVisibility('closed')}
            selected={visibility === 'closed'}
          />

          <Button label={uz.groups.create} onPress={submit} loading={submitting} style={styles.submit} />
        </View>
      </Screen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { paddingTop: spacing.md },
  label: { marginTop: spacing.sm, marginBottom: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  error: { marginTop: spacing.xxs },
  submit: { marginTop: spacing.xl },
});
