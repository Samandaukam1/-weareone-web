import React from 'react';
import { Redirect, usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { GlassCard } from '@/components/brand/GlassCard';
import { Screen } from '@/components/common/Screen';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

/**
 * `/auth` was used by an older web entry point but is not a route in the
 * current `(public)` group. Keep stale browser tabs/bookmarks recoverable
 * without adding a duplicate authentication screen.
 */
export default function NotFoundScreen() {
  const pathname = usePathname();
  const router = useRouter();
  const { colors } = useAppTheme();

  if (pathname === '/auth' || pathname.startsWith('/auth/')) {
    return <Redirect href="/welcome" />;
  }

  return (
    <Screen safeTop safeBottom decorative contentStyle={styles.screen}>
      <BrandLogo size={34} />
      <GlassCard style={styles.card}>
        <View style={[styles.icon, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}> 
          <Ionicons name="compass-outline" size={30} color={colors.primary} />
        </View>
        <AppText variant="largeTitle" align="center" accessibilityRole="header">
          Sahifa topilmadi
        </AppText>
        <AppText variant="body" color="textSecondary" align="center" style={styles.description}>
          Bu manzil mavjud emas yoki boshqa joyga ko‘chirilgan. Ilovaning bosh sahifasiga qaytishingiz mumkin.
        </AppText>
        <AppText variant="smallCaption" color="textMuted" align="center" numberOfLines={2}>
          {pathname}
        </AppText>
        <Button
          label="Bosh sahifaga qaytish"
          icon="home-outline"
          onPress={() => router.replace('/')}
          style={styles.action}
        />
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { justifyContent: 'center', gap: spacing.lg },
  card: { alignItems: 'center', gap: spacing.sm, maxWidth: 460, alignSelf: 'center' },
  icon: {
    width: 64,
    height: 64,
    borderRadius: radius.circle,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  description: { maxWidth: 360 },
  action: { alignSelf: 'center', marginTop: spacing.sm },
});
