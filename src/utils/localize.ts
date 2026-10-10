import type { AppLanguage } from '@/types/profile';

/**
 * Kardeş alanlı veriden (titleTr/titleEn, turkish/english) aktif dile düşeni
 * seçer. Veri tipleri iki alanı da zorunlu tuttuğu için eksik çeviri tsc'de
 * yakalanır; burada yedeğe düşme mantığı gerekmez.
 */
export function pick<T>(language: AppLanguage, tr: T, en: T): T {
  return language === 'en' ? en : tr;
}

export function otherLanguage(language: AppLanguage): AppLanguage {
  return language === 'tr' ? 'en' : 'tr';
}

interface Translatable {
  turkish: string;
  english: string;
}

/** Kelimenin (ya da `turkish`/`english` taşıyan herhangi bir kaydın) aktif dildeki karşılığı. */
export function meaningOf(item: Translatable, language: AppLanguage): string {
  return pick(language, item.turkish, item.english);
}

interface HasExample {
  exampleTurkishFull: string;
  exampleEnglishFull: string;
}

export function exampleTranslationOf(word: HasExample, language: AppLanguage): string {
  return pick(language, word.exampleTurkishFull, word.exampleEnglishFull);
}

/**
 * `titleTr`/`titleEn` gibi alan çiftlerinden aktif dildekini okur:
 * `localized(lesson, 'title', language)`. Çiftin iki yarısı da tipte zorunlu,
 * yani yanlış yazılmış bir taban adı tsc'de yakalanır.
 */
export function localized<B extends string>(
  item: { [K in `${B}Tr` | `${B}En`]: string },
  base: B,
  language: AppLanguage,
): string {
  return language === 'en' ? item[`${base}En`] : item[`${base}Tr`];
}

interface NamedCategory {
  name_tr: string;
  name_en: string;
  description_tr: string;
  description_en: string;
}

export function categoryNameOf(category: NamedCategory, language: AppLanguage): string {
  return pick(language, category.name_tr, category.name_en);
}

export function categoryDescriptionOf(category: NamedCategory, language: AppLanguage): string {
  return pick(language, category.description_tr, category.description_en);
}

/**
 * Dile duyarlı büyük harf. RN'nin `textTransform: 'uppercase'`'i TELEFONUN
 * diline göre çevirir, uygulamanın diline göre değil: İngilizce telefonda
 * Türkçe arayüz "PROFIL", Türkçe telefonda İngilizce arayüz "SETTİNGS" olur.
 * JS'nin toUpperCase'i dilden bağımsızdır; Türkçede noktalı i önceden İ'ye çevrilir.
 */
export function toUpper(text: string, language: AppLanguage): string {
  return language === 'tr' ? text.replace(/i/g, 'İ').toUpperCase() : text.toUpperCase();
}
