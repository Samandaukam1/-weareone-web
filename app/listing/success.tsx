import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';

export default function ListingSuccessScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  return (
    <Screen safeTop safeBottom contentStyle={styles.screen}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark" size={40} color={colors.textOnPrimary} />
        </View>
        <AppText variant="largeTitle" align="center">{uz.listings.create.successTitle}</AppText>
        <AppText color="textSecondary" align="center">{uz.listings.create.successBody}</AppText>
        <View style={styles.note}>
          <Ionicons name="shield-checkmark-outline" size={22} color={colors.primary} />
          <AppText variant="caption" color="textSecondary" style={styles.flex}>
            {uz.listings.create.moderationNote}
          </AppText>
        </View>
      </View>
      <Button
        label={uz.listings.create.successAction}
        onPress={() => router.replace('/(tabs)/listings')}
      />
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  screen: { justifyContent: 'space-between', paddingVertical: spacing.xl },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  iconCircle: {
    width: spacing.giant + spacing.md,
    height: spacing.giant + spacing.md,
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  flex: { flex: 1 },
});
