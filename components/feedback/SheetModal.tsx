import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { spacing, radius, shadows, motion } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface SheetModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * Bottom-sheet style modal built on the core Modal API (Expo Go safe).
 * Closes on overlay tap; content sits above the home indicator.
 */
export function SheetModal({ visible, onClose, title, children }: SheetModalProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const translateY = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      translateY.setValue(40);
      opacity.setValue(0);
      Animated.parallel([
        Animated.timing(translateY, { toValue: 0, duration: motion.normal, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: motion.normal, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, translateY, opacity]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
          onPress={onClose}
          accessibilityLabel="Yopish"
          accessibilityRole="button"
        />
        <Animated.View
          style={[
            styles.sheet,
            shadows.bottomSheet,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            { paddingBottom: Math.max(insets.bottom, spacing.md), transform: [{ translateY }], opacity },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
          {title ? (
            <AppText variant="sectionTitle" style={styles.title}>
              {title}
            </AppText>
          ) : null}
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderWidth: 1,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    maxHeight: '85%',
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  title: { marginBottom: spacing.sm },
});
