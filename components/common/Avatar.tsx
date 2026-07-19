import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { avatarSizes } from '@/constants/theme';
import { initials } from '@/utils/format';
import { useAppTheme } from '@/store/ThemeContext';

interface AvatarProps {
  name: string;
  color?: string;
  size?: keyof typeof avatarSizes;
  /** Remote photo; falls back to initials if missing or failed to load. */
  uri?: string;
  /** Show the online presence dot. */
  online?: boolean;
}

const fontSizeFor: Record<keyof typeof avatarSizes, number> = {
  sm: 13,
  md: 17,
  lg: 22,
  xl: 32,
};

/**
 * Avatar with photo support. The colored-initials circle is the guaranteed
 * fallback — the app stays fully usable if remote images never load.
 */
export function Avatar({ name, color, size = 'md', uri, online }: AvatarProps) {
  const { colors } = useAppTheme();
  const [failed, setFailed] = useState(false);
  const d = avatarSizes[size];
  const dot = Math.max(10, d / 4.5);
  const showPhoto = !!uri && !failed;

  return (
    <View style={{ width: d, height: d }}>
      <View
        style={[
          styles.circle,
          { width: d, height: d, borderRadius: d / 2, backgroundColor: color ?? colors.primary },
        ]}
      >
        <AppText
          style={{ fontSize: fontSizeFor[size], fontWeight: '600', color: '#FFFFFF' }}
          accessibilityElementsHidden
        >
          {initials(name)}
        </AppText>
        {showPhoto ? (
          <Image
            source={{ uri }}
            onError={() => setFailed(true)}
            accessible
            accessibilityLabel={name}
            style={[StyleSheet.absoluteFillObject, { borderRadius: d / 2 }]}
          />
        ) : null}
      </View>
      {online ? (
        <View
          style={[
            styles.dot,
            {
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: colors.online,
              borderColor: colors.background,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});
