import { INITIAL_CATEGORIES, INITIAL_VOCABULARY } from '@data/initialData';
import { CATEGORIES } from '@data/categoriesData';
import { UNITS } from '@data/lessonData';
import { CONJUGATIONS, PERSONS } from '@data/conjugationData';
import { ALPHABET_GROUPS, ALPHABET_LETTERS } from '@data/alphabetData';
import { GENDER_EXCEPTION_IDS, getGenderException } from '@data/nounData';
import { isOrderableSentence } from '@utils/sentenceOrder';

/**
 * İngilizce içeriğin Türkçeyle eşliği. Not alanları tipte isteğe bağlı
 * (yalnızca tuzaklı kayıtlarda dolu), bu yüzden "Türkçe notu olanın İngilizcesi
 * de var" kuralını tsc değil bu test sabitler.
 */
const TURKISH_ONLY = /[çğışöüÇĞİŞÖÜ]/;

describe('İngilizce içerik', () => {
  it('her kelimenin İngilizce karşılığı ve örnek cümle çevirisi var', () => {
    const missing = INITIAL_VOCABULARY.filter((word) => !word.english.trim() || !word.exampleEnglishFull.trim());
    expect(missing.map((word) => word.id)).toEqual([]);
  });

  it('İngilizce örnek cümlelerde Türkçe harf yok', () => {
    const broken = INITIAL_VOCABULARY.filter((word) => TURKISH_ONLY.test(word.exampleEnglishFull));
    expect(broken.map((word) => word.id)).toEqual([]);
  });

  it('İngilizce örnek cümlelerin çoğu ters kelime bankasına uygun', () => {
    // Ters bankada kutucuklar İngilizce cümleden kurulur; uygun cümle azsa
    // İngilizce kullanıcı bu soru tipini neredeyse hiç görmez.
    const orderable = INITIAL_VOCABULARY.filter((word) => isOrderableSentence(word.exampleEnglishFull));
    expect(orderable.length).toBeGreaterThan(INITIAL_VOCABULARY.length * 0.8);
  });

  it('kategoriler, üniteler ve dersler iki dilde adlandırılmış', () => {
    expect(CATEGORIES.filter((category) => !category.name_en || !category.description_en)).toEqual([]);
    const units = UNITS.filter((unit) => !unit.titleEn || !unit.subtitleEn);
    const lessons = UNITS.flatMap((unit) => unit.lessons).filter((lesson) => !lesson.titleEn || !lesson.descriptionEn);
    expect(units.map((unit) => unit.id)).toEqual([]);
    expect(lessons.map((lesson) => lesson.id)).toEqual([]);
  });

  it('Türkçe notu olan her fiil, harf ve cinsiyet istisnasının İngilizce notu da var', () => {
    expect(CONJUGATIONS.filter((verb) => Boolean(verb.noteTr) !== Boolean(verb.noteEn)).map((verb) => verb.wordId)).toEqual([]);
    expect(ALPHABET_LETTERS.filter((letter) => Boolean(letter.noteTr) !== Boolean(letter.noteEn)).map((l) => l.latin)).toEqual([]);
    expect(GENDER_EXCEPTION_IDS.filter((id) => !getGenderException(id)?.noteEn)).toEqual([]);
  });

  it('fiil ve zamir karşılıkları İngilizcede de dolu', () => {
    expect(CONJUGATIONS.filter((verb) => !verb.english).map((verb) => verb.wordId)).toEqual([]);
    expect(PERSONS.filter((person) => !person.english).map((person) => person.person)).toEqual([]);
  });

  it('alfabe ipuçları ve grup başlıkları İngilizcede de dolu', () => {
    expect(ALPHABET_LETTERS.filter((letter) => !letter.soundEn || !letter.exampleEn).map((l) => l.latin)).toEqual([]);
    expect(ALPHABET_GROUPS.filter((group) => !group.titleEn || !group.descriptionEn).map((g) => g.id)).toEqual([]);
  });
});

describe('kategori listesi', () => {
  it('categoriesData.ts ile vocabularyData.json aynı kategorileri ve kelime sayılarını taşır', () => {
    const counts = new Map<string, number>();
    for (const word of INITIAL_VOCABULARY) counts.set(word.category, (counts.get(word.category) ?? 0) + 1);
    expect(CATEGORIES.map((category) => [category.id, category.wordCount])).toEqual(
      INITIAL_CATEGORIES.map((category) => [category.id, counts.get(category.id) ?? 0]),
    );
    expect(INITIAL_CATEGORIES.map((category) => category.wordCount)).toEqual(CATEGORIES.map((category) => category.wordCount));
  });
});
