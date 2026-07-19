import React, { useEffect, useRef } from 'react';
import { Animated, ImageSourcePropType, ImageStyle, StyleSheet } from 'react-native';
import { motion } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface AnimatedIllustrationProps {
  source: ImageSourcePropType;
  accessibilityLabel: string;
  height?: number;
  style?: ImageStyle;
}

export function AnimatedIllustration({
  source,
  accessibilityLabel,
  height = 210,
  style,
}: AnimatedIllustrationProps) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, { toValue: 1, duration: motion.slow + 80, useNativeDriver: true }).start();
  }, [progress, reducedMotion]);

  return (
    <Animated.Image
      source={source}
      resizeMode="contain"
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.image,
        { height },
        style,
        {
          opacity: progress,
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
          ],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({ image: { width: '100%', maxWidth: 430, alignSelf: 'center' } });
