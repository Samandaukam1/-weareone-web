import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { SheetModal } from '@/components/feedback/SheetModal';
import { useToast } from '@/components/feedback/Toast';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { skillCategoryLabels, skillOptions } from '@/data/skills';
import { useProfile } from '@/store/ProfileContext';
import { makeId } from '@/utils/ids';
import { Availability, HelpSkill, HelpSkillCategory } from '@/types';

const CATEGORIES: HelpSkillCategory[] = ['professional', 'daily', 'health', 'relocation', 'community'];
const AVAILABILITY: Availability[] = ['available', 'busy', 'unavailable'];
const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: uz.profile.availabilityAvailable,
  busy: uz.profile.availabilityBusy,
  unavailable: uz.profile.availabilityUnavailable,
};

export default function ProfileHelpSkillsScreen() {
  const { profile, setHelpSkills, setAvailability } = useProfile();
  const { showToast } = useToast();
  const [skills, setSkills] = useState<HelpSkill[]>(profile.helpSkills);
  const [availability, setLocalAvailability] = useState(profile.availability);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const editing = skills.find((skill) => skill.id === editingId);

  const choose = (id: string, name: string, category: HelpSkillCategory) => {
    const selected = skills.find((skill) => skill.id === id);
    if (selected) {
      setEditingId(id);
      return;
    }
    setSkills((current) => [...current, { id, name, category, remote: true, inPerson: true, paid: false }]);
  };

  const addCustom = () => {
    const name = custom.trim();
    if (!name) return;
    const skill: HelpSkill = {
      id: makeId('custom-skill'),
      name,
      category: 'community',
      remote: true,
      inPerson: true,
      paid: false,
      custom: true,
    };
    setSkills((current) => [...current, skill]);
    setCustom('');
    setEditingId(skill.id);
  };

  const updateEditing = (patch: Partial<HelpSkill>) => {
    if (!editingId) return;
    setSkills((current) => current.map((skill) => skill.id === editingId ? { ...skill, ...patch } : skill));
  };

  const save = () => {
    setHelpSkills(skills);
    setAvailability(availability);
    showToast(uz.profile.skillsSavedToast);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.profile.helpSkillsEdit} />
      <Screen scroll keyboard safeBottom>
        <AppText variant="sectionTitle" style={styles.topTitle}>{uz.profile.availability}</AppText>
        {AVAILABILITY.map((item) => (
          <SelectRow key={item} label={AVAILABILITY_LABEL[item]} selected={availability === item} onPress={() => setLocalAvailability(item)} />
        ))}

        {CATEGORIES.map((category) => (
          <View key={category} style={styles.section}>
            <AppText variant="sectionTitle" style={styles.sectionTitle}>{skillCategoryLabels[category]}</AppText>
            <View style={styles.chips}>
              {skillOptions.filter((option) => option.category === category).map((option) => (
                <Chip
                  key={option.id}
                  label={option.name}
                  selected={skills.some((skill) => skill.id === option.id)}
                  onPress={() => choose(option.id, option.name, option.category)}
                />
              ))}
            </View>
          </View>
        ))}

        <View style={styles.section}>
          <AppText variant="sectionTitle" style={styles.sectionTitle}>{uz.common.other}</AppText>
          <View style={styles.chips}>
            {skills.filter((skill) => skill.custom).map((skill) => (
              <Chip key={skill.id} label={skill.name} selected onPress={() => setEditingId(skill.id)} />
            ))}
          </View>
          <View style={styles.customRow}>
            <View style={styles.flex}>
              <TextField
                placeholder={uz.onboarding.helpCustomPlaceholder}
                value={custom}
                onChangeText={setCustom}
                onSubmitEditing={addCustom}
              />
            </View>
            <Button
              label={uz.onboarding.helpCustomAdd}
              onPress={addCustom}
              variant="secondary"
              fullWidth={false}
              disabled={!custom.trim()}
            />
          </View>
        </View>

        {skills.length === 0 ? <AppText variant="caption" color="error">{uz.onboarding.helpRequired}</AppText> : null}
        <Button label={uz.common.save} onPress={save} disabled={skills.length === 0} style={styles.save} />
      </Screen>

      <SheetModal visible={editing !== undefined} onClose={() => setEditingId(null)} title={editing?.name}>
        {editing ? (
          <View>
            <TextField
              label={uz.profile.skillDescription}
              placeholder={uz.profile.skillDescriptionPlaceholder}
              value={editing.description ?? ''}
              onChangeText={(description) => updateEditing({ description })}
              multiline
              multilineHeight={96}
            />
            <SelectRow label={uz.profile.remoteHelp} switchValue={editing.remote} onSwitchChange={(remote) => updateEditing({ remote })} />
            <SelectRow label={uz.profile.inPersonHelp} switchValue={editing.inPerson} onSwitchChange={(inPerson) => updateEditing({ inPerson })} />
            <SelectRow label={uz.profile.paidHelp} switchValue={editing.paid} onSwitchChange={(paid) => updateEditing({ paid })} />
            <Button
              label={uz.profile.removeSkill}
              onPress={() => {
                setSkills((current) => current.filter((skill) => skill.id !== editing.id));
                setEditingId(null);
              }}
              variant="danger"
              style={styles.remove}
            />
            <Button label={uz.common.done} onPress={() => setEditingId(null)} variant="secondary" />
          </View>
        ) : null}
      </SheetModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topTitle: { marginTop: spacing.md, marginBottom: spacing.xs },
  section: { marginTop: spacing.xl },
  sectionTitle: { marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  customRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs, marginTop: spacing.sm },
  flex: { flex: 1 },
  save: { marginTop: spacing.xl },
  remove: { marginTop: spacing.sm },
});
