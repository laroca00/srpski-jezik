import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { minTouchSize } from '@design/spacing';
import { useThemeColors } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { tapFeedback } from '@services/haptics';
import { isWordSaved, setWordSaved } from '@services/savedWordsService';

/** Kelime sayfasındaki yer işareti: kelime defterine ekler / çıkarır (şema v6). */
export function SaveWordButton({ wordId }: { wordId: string }) {
  const colors = useThemeColors();
  const { t } = useLocale();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    isWordSaved(wordId)
      .then((value) => {
        if (active) setSaved(value);
      })
      .catch((error) => console.warn('[SaveWordButton] okunamadı:', error));
    return () => {
      active = false;
    };
  }, [wordId]);

  const toggle = () => {
    tapFeedback();
    const next = !saved;
    setSaved(next);
    setWordSaved(wordId, next).catch((error) => {
      console.warn('[SaveWordButton] kaydedilemedi:', error);
      setSaved(!next);
    });
  };

  return (
    <Pressable
      onPress={toggle}
      hitSlop={8}
      style={styles.button}
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? t.savedWords.remove : t.savedWords.add}
    >
      <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={26} color={saved ? colors.brand.secondary : colors.text.secondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: minTouchSize, height: minTouchSize, alignItems: 'center', justifyContent: 'center' },
});
