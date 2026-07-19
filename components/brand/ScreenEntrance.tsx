import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { motion } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ScreenEntrance({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reducedMotion = useReducedMotion();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    if (reducedMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: motion.entrance, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: motion.entrance, useNativeDriver: true }),
    ]).start();
  }, [opacity, reducedMotion, translateY]);

  return (
    <Animated.View style={[styles.flex, style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
