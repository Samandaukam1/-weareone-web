import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/buttons/Button';
import { uz } from '@/constants/strings';
import { spacing } from '@/constants/theme';
import { skillOptions, skillCategoryLabels } from '@/data/skills';
import { HelpSkill, HelpSkillCategory } from '@/types';
import { makeId } from '@/utils/ids';
import { useOnboarding } from '@/store/OnboardingContext';

const CATEGORY_ORDER: HelpSkillCategory[] = [
  'professional',
  'daily',
  'health',
  'relocation',
  'community',
];

/**
 * Mandatory step — the core "Men nimalarda yordam bera olaman?" system.
 * Continue stays disabled until at least one skill is selected.
 */
export default function HelpSkillsScreen() {
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const [customSkill, setCustomSkill] = useState('');

  const isSelected = (id: string) => draft.helpSkills.some((s) => s.id === id);

  const toggleSkill = (id: string, name: string, category: HelpSkillCategory) => {
    if (isSelected(id)) {
      update({ helpSkills: draft.helpSkills.filter((s) => s.id !== id) });
    } else {
      const skill: HelpSkill = { id, name, category, remote: true, inPerson: true, paid: false };
      update({ helpSkills: [...draft.helpSkills, skill] });
    }
  };

  const addCustom = () => {
    const name = customSkill.trim();
    if (!name) return;
    const skill: HelpSkill = {
      id: makeId('custom'),
      name,
      category: 'community',
      remote: true,
      inPerson: true,
      paid: false,
      custom: true,
    };
    update({ helpSkills: [...draft.helpSkills, skill] });
    setCustomSkill('');
  };

  return (
    <StepScreen
      step={6}
      title={uz.onboarding.helpTitle}
      subtitle={uz.onboarding.helpSubtitle}
      onContinue={() => router.push('/(onboarding)/interests')}
      continueDisabled={draft.helpSkills.length === 0}
      footerHint={draft.helpSkills.length === 0 ? uz.onboarding.helpRequired : undefined}
      scroll
    >
      {CATEGORY_ORDER.map((category) => (
        <View key={category} style={styles.section}>
          <AppText variant="sectionTitle" style={styles.sectionTitle}>
            {skillCategoryLabels[category]}
          </AppText>
          <View style={styles.chips}>
            {skillOptions
              .filter((s) => s.category === category)
              .map((s) => (
                <Chip
                  key={s.id}
                  label={s.name}
                  selected={isSelected(s.id)}
                  onPress={() => toggleSkill(s.id, s.name, s.category)}
                />
              ))}
          </View>
        </View>
      ))}

      <View style={styles.section}>
        <AppText variant="sectionTitle" style={styles.sectionTitle}>
          {uz.common.other}
        </AppText>
        {draft.helpSkills.filter((s) => s.custom).length > 0 ? (
          <View style={styles.chips}>
            {draft.helpSkills
              .filter((s) => s.custom)
              .map((s) => (
                <Chip
                  key={s.id}
                  label={s.name}
                  selected
                  removable
                  onPress={() => update({ helpSkills: draft.helpSkills.filter((x) => x.id !== s.id) })}
                />
              ))}
          </View>
        ) : null}
        <View style={styles.customRow}>
          <View style={styles.customInput}>
            <TextField
              placeholder={uz.onboarding.helpCustomPlaceholder}
              value={customSkill}
              onChangeText={setCustomSkill}
              onSubmitEditing={addCustom}
              returnKeyType="done"
            />
          </View>
          <Button
            label={uz.onboarding.helpCustomAdd}
            onPress={addCustom}
            variant="secondary"
            fullWidth={false}
            disabled={customSkill.trim().length === 0}
            style={styles.customButton}
          />
        </View>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  sectionTitle: { marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  customRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs, marginTop: spacing.xs },
  customInput: { flex: 1 },
  customButton: { minHeight: 52 },
});
