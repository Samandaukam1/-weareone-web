import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { useToast } from '@/components/feedback/Toast';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { useProfile } from '@/store/ProfileContext';
import { Availability } from '@/types';
import { AVATAR_PERMISSION_DENIED } from '@/services/avatarService';

const AVAILABILITY: Availability[] = ['available', 'busy', 'unavailable'];
const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: uz.profile.availabilityAvailable,
  busy: uz.profile.availabilityBusy,
  unavailable: uz.profile.availabilityUnavailable,
};

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { profile, updateProfile, pickAndUploadAvatar } = useProfile();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState(profile.fullName);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio ?? '');
  const [profession, setProfession] = useState(profile.profession ?? '');
  const [workplace, setWorkplace] = useState(profile.workplace ?? '');
  const [education, setEducation] = useState(profile.education ?? '');
  const [availability, setAvailability] = useState(profile.availability);
  const [uploading, setUploading] = useState(false);

  const handlePickPhoto = async () => {
    if (uploading) return;
    setUploading(true);
    try {
      const url = await pickAndUploadAvatar();
      if (url) showToast(uz.profile.savedToast, 'success');
    } catch (error) {
      const denied = error instanceof Error && error.message === AVATAR_PERMISSION_DENIED;
      showToast(denied ? 'Galereyaga ruxsat berilmadi' : 'Rasmni yuklashda xatolik', 'error');
    } finally {
      setUploading(false);
    }
  };

  const save = () => {
    updateProfile({
      fullName: fullName.trim() || profile.fullName,
      username: username.trim() || profile.username,
      bio: bio.trim(),
      profession: profession.trim(),
      workplace: workplace.trim(),
      education: education.trim(),
      availability,
    });
    showToast(uz.profile.savedToast);
    router.back();
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.profile.editProfile} />
      <Screen scroll keyboard safeBottom>
        <View style={styles.avatarSection}>
          <Avatar name={profile.fullName} color={profile.avatarColor} uri={profile.avatarUrl} size="xl" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={uz.onboarding.photoPick}
            accessibilityState={{ disabled: uploading, busy: uploading }}
            disabled={uploading}
            onPress={handlePickPhoto}
            style={({ pressed }) => [styles.changePhoto, pressed ? { opacity: 0.6 } : null]}
          >
            {uploading ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Ionicons name="camera-outline" size={18} color={colors.primary} />
            )}
            <AppText variant="bodyMedium" style={{ color: colors.primary }}>
              {uz.onboarding.photoPick}
            </AppText>
          </Pressable>
        </View>
        <View style={styles.form}>
          <TextField label={uz.auth.fullName} value={fullName} onChangeText={setFullName} />
          <TextField label={uz.profile.username} value={username} onChangeText={setUsername} autoCapitalize="none" />
          <TextField label={uz.profile.bio} placeholder={uz.profile.bioPlaceholder} value={bio} onChangeText={setBio} multiline />
          <TextField label={uz.profile.profession} value={profession} onChangeText={setProfession} />
          <TextField label={uz.profile.workplace} value={workplace} onChangeText={setWorkplace} />
          <TextField label={uz.profile.education} value={education} onChangeText={setEducation} />
        </View>
        <AppText variant="label" color="textSecondary" style={styles.label}>{uz.profile.availability}</AppText>
        {AVAILABILITY.map((item) => (
          <SelectRow key={item} label={AVAILABILITY_LABEL[item]} selected={availability === item} onPress={() => setAvailability(item)} />
        ))}
        <Button label={uz.profile.saveProfile} onPress={save} style={styles.save} />
      </Screen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarSection: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg },
  changePhoto: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  form: { paddingTop: spacing.md },
  label: { marginTop: spacing.sm, marginBottom: spacing.xs },
  save: { marginTop: spacing.xl },
});
