import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { IconButton } from '@/components/buttons/IconButton';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { useAppTheme } from '@/store/ThemeContext';

interface ScreenHeaderProps {
  title?: string;
  /** Hide the back button (e.g. modal roots). */
  noBack?: boolean;
  right?: React.ReactNode;
  /** Custom back behaviour; defaults to router.back(). */
  onBack?: () => void;
  transparent?: boolean;
}

/** Standard header with safe-area top inset, back button and right slot. */
export function ScreenHeader({ title, noBack = false, right, onBack, transparent = false }: ScreenHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: insets.top },
        transparent
          ? styles.transparent
          : { backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={styles.bar}>
        <View style={styles.side}>
          {!noBack ? (
            <IconButton
              icon="arrow-back"
              onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
              accessibilityLabel={uz.common.back}
            />
          ) : null}
        </View>
        <AppText variant="cardTitle" numberOfLines={1} style={styles.title}>
          {title ?? ''}
        </AppText>
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  transparent: { backgroundColor: 'transparent' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: spacing.xxs,
  },
  side: { minWidth: 88, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
});
