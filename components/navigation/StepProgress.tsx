import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { motion, radius } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/store/ThemeContext';

export function StepProgress({ progress }: { progress: number }) {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const animated = useRef(new Animated.Value(0)).current;
  const normalized = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    if (reducedMotion) {
      animated.setValue(normalized);
      return;
    }
    Animated.timing(animated, {
      toValue: normalized,
      duration: motion.slow,
      useNativeDriver: false,
    }).start();
  }, [animated, normalized, reducedMotion]);

  return (
    <View style={[styles.track, { backgroundColor: colors.border }]}> 
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: colors.primary,
            width: animated.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
