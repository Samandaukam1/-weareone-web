import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { SelectRow } from '@/components/forms/SelectRow';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { ActionSheet } from '@/components/feedback/ActionSheet';
import { useToast } from '@/components/feedback/Toast';
import { radius, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { useSession } from '@/store/SessionContext';
import { ThemePreference, useAppTheme } from '@/store/ThemeContext';

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors: themeColors } = useAppTheme();
  return (
    <View style={styles.section}>
      <AppText variant="label" color="textMuted" style={styles.sectionTitle}>{title}</AppText>
      <View style={[styles.group, { backgroundColor: themeColors.background, borderColor: themeColors.border }]}> 
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { signOut } = useSession();
  const { showToast } = useToast();
  const { colors: themeColors, preference, setPreference } = useAppTheme();
  const [signOutVisible, setSignOutVisible] = useState(false);
  const [themeVisible, setThemeVisible] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState(true);
  const [lastActive, setLastActive] = useState(true);
  const [notifications, setNotifications] = useState({
    messages: true,
    communities: true,
    groups: true,
    listings: true,
    events: true,
    marketing: false,
    email: true,
    push: true,
  });
  const comingSoon = () => showToast(uz.settings.comingSoonToast, 'info');
  const setNotification = (key: keyof typeof notifications, value: boolean) =>
    setNotifications((current) => ({ ...current, [key]: value }));
  const themeLabels: Record<ThemePreference, string> = {
    system: uz.settings.themeSystem,
    light: uz.settings.themeLight,
    dark: uz.settings.themeDark,
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.settings.title} />
      <Screen scroll safeBottom backgroundColor={themeColors.surface}>
        <SettingsSection title={uz.settings.account}>
          <SelectRow label={uz.settings.personalInfo} icon="person-outline" onPress={() => router.push('/profile/edit')} />
          <SelectRow label={uz.settings.email} icon="mail-outline" value={uz.settings.comingSoon} onPress={comingSoon} />
          <SelectRow label={uz.settings.phone} icon="call-outline" value={uz.settings.comingSoon} onPress={comingSoon} />
          <SelectRow label={uz.settings.password} icon="key-outline" onPress={comingSoon} />
          <SelectRow label={uz.settings.verification} icon="shield-checkmark-outline" onPress={() => router.push('/profile/verification')} />
          <SelectRow label={uz.settings.deleteAccount} icon="trash-outline" destructive onPress={comingSoon} />
        </SettingsSection>

        <SettingsSection title={uz.settings.privacy}>
          <SelectRow label={uz.settings.profileVisibility} icon="eye-outline" value={uz.profile.visibility.everyone} onPress={comingSoon} />
          <SelectRow label={uz.settings.contactVisibility} icon="people-outline" value={uz.profile.visibility.community} onPress={comingSoon} />
          <SelectRow label={uz.settings.onlineStatus} icon="radio-outline" switchValue={onlineStatus} onSwitchChange={setOnlineStatus} />
          <SelectRow label={uz.settings.lastActive} icon="time-outline" switchValue={lastActive} onSwitchChange={setLastActive} />
          <SelectRow label={uz.settings.blockedUsers} icon="ban-outline" onPress={comingSoon} />
          <SelectRow label={uz.settings.contactRequests} icon="person-add-outline" onPress={comingSoon} />
        </SettingsSection>

        <SettingsSection title={uz.settings.notifications}>
          <SelectRow label={uz.settings.notifMessages} switchValue={notifications.messages} onSwitchChange={(value) => setNotification('messages', value)} />
          <SelectRow label={uz.settings.notifCommunities} switchValue={notifications.communities} onSwitchChange={(value) => setNotification('communities', value)} />
          <SelectRow label={uz.settings.notifGroups} switchValue={notifications.groups} onSwitchChange={(value) => setNotification('groups', value)} />
          <SelectRow label={uz.settings.notifListings} switchValue={notifications.listings} onSwitchChange={(value) => setNotification('listings', value)} />
          <SelectRow label={uz.settings.notifEvents} switchValue={notifications.events} onSwitchChange={(value) => setNotification('events', value)} />
          <SelectRow label={uz.settings.notifMarketing} switchValue={notifications.marketing} onSwitchChange={(value) => setNotification('marketing', value)} />
          <SelectRow label={uz.settings.notifEmail} switchValue={notifications.email} onSwitchChange={(value) => setNotification('email', value)} />
          <SelectRow label={uz.settings.notifPush} switchValue={notifications.push} onSwitchChange={(value) => setNotification('push', value)} />
        </SettingsSection>

        <SettingsSection title={uz.settings.appearance}>
          <SelectRow
            label={uz.settings.appearance}
            icon="color-palette-outline"
            value={themeLabels[preference]}
            onPress={() => setThemeVisible(true)}
          />
          <SelectRow label={uz.settings.language} icon="language-outline" value={uz.settings.langUz} onPress={comingSoon} />
        </SettingsSection>

        <SettingsSection title={uz.settings.safety}>
          <SelectRow label={uz.settings.reportHistory} icon="flag-outline" onPress={() => router.push('/report')} />
          <SelectRow label={uz.settings.guidelines} icon="shield-outline" onPress={comingSoon} />
          <SelectRow label={uz.settings.helpCenter} icon="help-circle-outline" onPress={comingSoon} />
        </SettingsSection>

        <SettingsSection title={uz.settings.legal}>
          <SelectRow label={uz.settings.terms} icon="document-text-outline" onPress={comingSoon} />
          <SelectRow label={uz.settings.privacyPolicy} icon="lock-closed-outline" onPress={comingSoon} />
          <SelectRow label={uz.settings.communityRules} icon="people-circle-outline" onPress={comingSoon} />
        </SettingsSection>

        <SettingsSection title={uz.settings.about}>
          <SelectRow label={uz.settings.version} icon="information-circle-outline" value={uz.settings.versionNumber} />
          <SelectRow label={uz.settings.support} icon="heart-outline" onPress={comingSoon} />
        </SettingsSection>

        <View style={[styles.signOut, { backgroundColor: themeColors.errorSoft }]}> 
          <SelectRow label={uz.settings.signOut} icon="log-out-outline" destructive onPress={() => setSignOutVisible(true)} />
        </View>
      </Screen>

      <ConfirmDialog
        visible={signOutVisible}
        title={uz.settings.signOutConfirmTitle}
        body={uz.settings.signOutConfirmBody}
        confirmLabel={uz.settings.signOut}
        destructive
        onCancel={() => setSignOutVisible(false)}
        onConfirm={() => {
          setSignOutVisible(false);
          signOut();
          router.replace('/(public)/welcome');
        }}
      />
      <ActionSheet
        visible={themeVisible}
        onClose={() => setThemeVisible(false)}
        title={uz.settings.themeTitle}
        actions={[
          {
            key: 'system',
            label: uz.settings.themeSystem,
            icon: preference === 'system' ? 'checkmark-circle' : 'phone-portrait-outline',
            onPress: () => setPreference('system'),
          },
          {
            key: 'light',
            label: uz.settings.themeLight,
            icon: preference === 'light' ? 'checkmark-circle' : 'sunny-outline',
            onPress: () => setPreference('light'),
          },
          {
            key: 'dark',
            label: uz.settings.themeDark,
            icon: preference === 'dark' ? 'checkmark-circle' : 'moon-outline',
            onPress: () => setPreference('dark'),
          },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xl },
  sectionTitle: { marginBottom: spacing.xs, marginLeft: spacing.xs, textTransform: 'uppercase' },
  group: { borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden' },
  signOut: { marginTop: spacing.xl, borderRadius: radius.lg, overflow: 'hidden' },
});
