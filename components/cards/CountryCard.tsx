import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { colors, minTouchTarget, motion, radius, shadows, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { Country } from '@/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/store/ThemeContext';

interface CountryCardProps {
  country: Country;
  selected: boolean;
  onPress: () => void;
}

export function CountryCard({ country, selected, onPress }: CountryCardProps) {
  const { colors: themeColors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(selected ? 1 : 0);
      return;
    }
    Animated.timing(progress, {
      toValue: selected ? 1 : 0,
      duration: motion.normal,
      useNativeDriver: true,
    }).start();
  }, [progress, reducedMotion, selected]);

  return (
    <Animated.View
      style={[
        { transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] }) }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={country.name}
        accessibilityState={{ selected }}
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: selected ? themeColors.primaryLight : themeColors.glass,
            borderColor: selected ? themeColors.brandPurple : themeColors.border,
          },
          pressed ? styles.pressed : null,
        ]}
      >
        <View style={[styles.flagWrap, { backgroundColor: themeColors.surfaceElevated }]}> 
          <AppText style={styles.flag}>{country.flag}</AppText>
        </View>
        <View style={styles.text}>
          <AppText variant="bodyMedium" numberOfLines={1}>{country.name}</AppText>
          <AppText variant="smallCaption" color="textMuted">{uz.countries.regions[country.region]}</AppText>
        </View>
        <Animated.View style={{ opacity: progress, transform: [{ scale: progress }] }}>
          <View style={[styles.check, { backgroundColor: themeColors.primary }]}> 
            <Ionicons name="checkmark" size={15} color={themeColors.textOnPrimary} />
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: minTouchTarget + 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: { backgroundColor: colors.primaryLight, borderColor: colors.brandPurple },
  pressed: { opacity: 0.78 },
  flagWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  flag: { fontSize: 23 },
  text: { flex: 1 },
  check: {
    width: 25,
    height: 25,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});
