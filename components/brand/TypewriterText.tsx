import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface TypewriterTextProps {
  /** Words typed one after another in a loop. */
  words: string[];
  /** ms per typed character. */
  typeSpeed?: number;
  /** ms per deleted character. */
  deleteSpeed?: number;
  /** Hold time after a word is fully typed. */
  holdMs?: number;
}

/**
 * Placeholder text that types itself like a keyboard: word appears
 * character-by-character, holds, deletes, then the next word starts.
 * A blinking cursor follows the text. Reduced motion → static full list.
 */
export function TypewriterText({
  words,
  typeSpeed = 90,
  deleteSpeed = 40,
  holdMs = 1300,
}: TypewriterTextProps) {
  const reducedMotion = useReducedMotion();
  const [text, setText] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Restart only when the actual word list changes, not on parent re-renders.
  const wordsKey = words.join('|');

  useEffect(() => {
    if (reducedMotion || words.length === 0) return;
    const cursorLoop = setInterval(() => setCursorVisible((v) => !v), 480);

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const word = words[wordIndex] ?? '';
      if (!deleting) {
        charIndex += 1;
        setText(word.slice(0, charIndex));
        if (charIndex >= word.length) {
          deleting = true;
          timer.current = setTimeout(tick, holdMs);
          return;
        }
        timer.current = setTimeout(tick, typeSpeed);
      } else {
        charIndex -= 1;
        setText(word.slice(0, charIndex));
        if (charIndex <= 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          timer.current = setTimeout(tick, typeSpeed * 2);
          return;
        }
        timer.current = setTimeout(tick, deleteSpeed);
      }
    };
    timer.current = setTimeout(tick, typeSpeed);

    return () => {
      clearInterval(cursorLoop);
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordsKey, typeSpeed, deleteSpeed, holdMs, reducedMotion]);

  if (reducedMotion) {
    return (
      <AppText variant="body" color="textMuted" numberOfLines={1}>
        {words.join(', ')}…
      </AppText>
    );
  }

  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <AppText variant="body" color="textMuted" numberOfLines={1}>
        {text}
      </AppText>
      <AppText variant="body" color="primary" style={{ opacity: cursorVisible ? 1 : 0 }}>
        |
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
