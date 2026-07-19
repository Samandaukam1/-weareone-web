import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { IconButton } from '@/components/buttons/IconButton';
import { TextField } from '@/components/forms/TextField';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { EmptyState } from '@/components/feedback/EmptyState';
import { useToast } from '@/components/feedback/Toast';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { platformColorFor } from '@/utils/color';
import { useProfile } from '@/store/ProfileContext';
import { makeId } from '@/utils/ids';
import { ContactVisibility, SocialPlatform } from '@/types';

const PLATFORMS = Object.keys(uz.profile.platforms) as SocialPlatform[];
const VISIBILITIES = Object.keys(uz.profile.visibility) as ContactVisibility[];
const PLATFORM_ICONS: Record<SocialPlatform, keyof typeof Ionicons.glyphMap> = {
  telegram: 'paper-plane-outline',
  instagram: 'logo-instagram',
  linkedin: 'logo-linkedin',
  facebook: 'logo-facebook',
  tiktok: 'musical-notes-outline',
  youtube: 'logo-youtube',
  whatsapp: 'logo-whatsapp',
  website: 'globe-outline',
  email: 'mail-outline',
  phone: 'call-outline',
};

export default function SocialLinksScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { profile, setSocialLinks } = useProfile();
  const { showToast } = useToast();
  const [links, setLinks] = useState(profile.socialLinks);
  const [platform, setPlatform] = useState<SocialPlatform>('telegram');
  const [value, setValue] = useState('');
  const [visibility, setVisibility] = useState<ContactVisibility>('community');
  const [error, setError] = useState<string>();

  const remove = (id: string) => {
    const next = links.filter((link) => link.id !== id);
    setLinks(next);
    setSocialLinks(next);
    showToast(uz.profile.linkDeletedToast, 'info');
  };

  const add = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError(uz.profile.linkRequired);
      return;
    }
    const next = [...links, { id: makeId('social'), platform, value: trimmed, visibility }];
    setLinks(next);
    setSocialLinks(next);
    setValue('');
    setError(undefined);
    showToast(uz.profile.linkAddedToast);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.profile.socialLinksEdit} />
      <Screen scroll keyboard safeBottom>
        {links.length === 0 ? (
          <EmptyState compact icon="link-outline" title={uz.profile.noSocialLinks} />
        ) : (
          <View style={styles.links}>
            {links.map((link) => (
              <View key={link.id} style={styles.linkRow}>
                <View style={styles.iconCircle}>
                  <Ionicons name={PLATFORM_ICONS[link.platform]} size={20} color={platformColorFor(link.platform)} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyMedium">{uz.profile.platforms[link.platform]}</AppText>
                  <AppText variant="caption" color="textSecondary" numberOfLines={1}>{link.value}</AppText>
                  <AppText variant="smallCaption" color="textMuted">{uz.profile.visibility[link.visibility]}</AppText>
                </View>
                <IconButton icon="close" onPress={() => remove(link.id)} accessibilityLabel={uz.common.delete} size={18} />
              </View>
            ))}
          </View>
        )}

        <AppText variant="sectionTitle" style={styles.addTitle}>{uz.profile.addSocialLink}</AppText>
        <View style={styles.chips}>
          {PLATFORMS.map((item) => (
            <Chip key={item} label={uz.profile.platforms[item]} selected={platform === item} onPress={() => setPlatform(item)} />
          ))}
        </View>
        <TextField
          label={uz.profile.platforms[platform]}
          placeholder={uz.profile.linkPlaceholder}
          value={value}
          onChangeText={(next) => {
            setValue(next);
            setError(undefined);
          }}
          error={error}
          autoCapitalize="none"
        />
        <AppText variant="label" color="textSecondary" style={styles.visibility}>{uz.groups.visibility}</AppText>
        {VISIBILITIES.map((item) => (
          <SelectRow key={item} label={uz.profile.visibility[item]} selected={visibility === item} onPress={() => setVisibility(item)} />
        ))}
        <Button label={uz.common.save} onPress={add} style={styles.save} />
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  links: { marginTop: spacing.md },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.divider },
  iconCircle: { width: spacing.xxxl, height: spacing.xxxl, borderRadius: radius.circle, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  flex: { flex: 1 },
  addTitle: { marginTop: spacing.xxl, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.lg },
  visibility: { marginBottom: spacing.xs },
  save: { marginTop: spacing.lg },
});
