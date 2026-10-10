import { useMemo } from 'react';
import { useLocale } from '@context/LocaleContext';
import { exampleTranslationOf, meaningOf, otherLanguage } from '@utils/localize';

interface Translatable {
  turkish: string;
  english: string;
}

interface HasExample {
  exampleTurkishFull: string;
  exampleEnglishFull: string;
}

/**
 * Kelime karşılıklarının gösterimi. İki dilli profilde ikinci dil ayrı döner
 * (kart gibi geniş yerlerde alt satıra) ya da tek satırda birleşik
 * ("Merhaba · Hello", liste satırları gibi dar yerlerde).
 *
 * Yalnızca GÖSTERİM içindir: quiz şıkları ve cevap karşılaştırması her zaman
 * tek dille yapılır (bkz. quizService — iki dilli şık cevabı ele verir).
 */
export function useWordText() {
  const { language, profile } = useLocale();
  const second = profile.bilingual ? otherLanguage(language) : null;

  return useMemo(
    () => ({
      meaning: (item: Translatable) => meaningOf(item, language),
      secondaryMeaning: (item: Translatable) => (second ? meaningOf(item, second) : undefined),
      combinedMeaning: (item: Translatable) =>
        second ? `${meaningOf(item, language)} · ${meaningOf(item, second)}` : meaningOf(item, language),
      example: (word: HasExample) => exampleTranslationOf(word, language),
      secondaryExample: (word: HasExample) => (second ? exampleTranslationOf(word, second) : undefined),
    }),
    [language, second],
  );
}
