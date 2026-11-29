import { UNITS } from '@data/lessonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getLessonIntro, LESSON_INTRO_IDS } from '@data/lessonIntroData';
import { inflectedForms } from '@utils/dictionary';
import type { Lesson } from '@/types/lesson';

/**
 * D1 (26 Kasım): her kelime dersi 8-12 kelime, başında giriş + 3 örnek, sonunda
 * 4-6 replikli mini diyalog; Sırpça metin yalnızca o derse kadar öğretilmiş
 * kelimelerden. Üniteler müfredat sırasıyla tamamlanıyor: kural bu sabite kadar
 * olan ünitelere uygulanır, madde bitince son üniteye çekilir (geçici izin
 * listesi yerine tek sınır).
 */
const D1_DONE_THROUGH_UNIT = 59;

/** Ders dışı ama diyalogda kaçınılmaz küçük sözcükler: bağlaçlar (a, i) ve özne zamirleri (u2 çekim dersinde tablo hâlinde). */
const FUNCTION_WORDS = new Set(['a', 'i', 'ja', 'ti', 'on', 'ona', 'ono', 'mi', 'vi', 'oni', 'one']);
/**
 * Dilbilgisi dersinin kendi öğrettiği küçük sözcükler: dersten sonra bilinir sayılır.
 * Lokativ dersi (u11_loc) u / na / o edatlarını ve Gde? / Kuda? karşıtlığını öğretir;
 * ondan önceki diyaloglarda "u" yok (yer "Gde je...?", "tamo", "levo" ile kuruldu).
 * Genitiv dersi (u12_gen) od / do / iz / kod / bez kalıplarını, instrumental dersi
 * (u13_ins) sa'yı öğretir (genitiveData, instrumentalData).
 */
const GRAMMAR_WORDS: Partial<Record<string, readonly string[]>> = {
  Locative: ['u', 'na', 'o'],
  Genitive: ['od', 'do', 'iz', 'kod', 'bez'],
  Instrumental: ['sa'],
};
/** Diyalog kişileri. */
const NAMES = new Set(['ana', 'marko']);

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

const tokens = (sentence: string) =>
  sentence
    .toLowerCase()
    .split(/[\s,.!?;:"“”„—()…-]+/)
    .filter(Boolean);

/** Müfredat sırasıyla her dersin önünde öğretilmiş sözcük kümesi (dersin kendi kelimeleri dâhil). */
function lexiconByLesson(): Map<string, Set<string>> {
  const known = new Set<string>();
  const result = new Map<string, Set<string>>();
  for (const unit of UNITS) {
    for (const lesson of unit.lessons) {
      for (const id of lesson.wordIds) {
        const word = byId.get(id);
        if (!word) continue;
        tokens(word.serbian).forEach((token) => known.add(token));
        inflectedForms(word).forEach((form) => tokens(form.form).forEach((token) => known.add(token)));
      }
      (lesson.grammarRoute ? GRAMMAR_WORDS[lesson.grammarRoute] ?? [] : []).forEach((token) => known.add(token));
      result.set(lesson.id, new Set(known));
    }
  }
  return result;
}

const LEXICON = lexiconByLesson();

/**
 * Sınırın içindeki her kelime dersi, sınırın ötesinde girişi önceden yazılmış dersler de
 * (26 Kasım: u46 yeni kelime partisiyle birlikte geldi) aynı kurallarla sınanır.
 */
function doneLessons(): Lesson[] {
  return UNITS.flatMap((unit) => unit.lessons.filter((lesson) => lesson.kind === 'vocabulary' && (unit.order <= D1_DONE_THROUGH_UNIT || getLessonIntro(lesson.id) !== undefined)));
}

const sentenceCount = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜĆČĐŠŽ"“])/).filter((part) => part.trim()).length;

describe('ders girişi ve mini diyalog (D1)', () => {
  const lessons = doneLessons();

  it('tamamlanan ünitelerde kelime dersi var (sınır boş değil)', () => {
    expect(lessons.length).toBeGreaterThan(0);
  });

  it('her kelime dersi 8-12 kelime', () => {
    const broken = lessons.filter((lesson) => lesson.wordIds.length < 8 || lesson.wordIds.length > 12).map((lesson) => `${lesson.id}: ${lesson.wordIds.length}`);
    expect(broken).toEqual([]);
  });

  it('her kelime dersinin girişi, 3 örneği ve 4-6 replikli diyaloğu var', () => {
    for (const lesson of lessons) {
      const intro = getLessonIntro(lesson.id);
      expect({ lesson: lesson.id, hasIntro: intro !== undefined }).toEqual({ lesson: lesson.id, hasIntro: true });
      if (!intro) continue;
      for (const text of [intro.introTr, intro.introEn]) {
        expect(sentenceCount(text)).toBeGreaterThanOrEqual(2);
        expect(sentenceCount(text)).toBeLessThanOrEqual(3);
      }
      expect(intro.examples).toHaveLength(3);
      expect(intro.dialogue.length).toBeGreaterThanOrEqual(4);
      expect(intro.dialogue.length).toBeLessThanOrEqual(6);
      for (const item of [...intro.examples, ...intro.dialogue]) {
        expect(item.serbian.trim()).not.toBe('');
        expect(item.turkish.trim()).not.toBe('');
        expect(item.english.trim()).not.toBe('');
        expect(item.serbian).not.toMatch(/[Ѐ-ӿ]/);
      }
      for (const line of intro.dialogue) {
        expect(line.speakerTr.trim()).not.toBe('');
        expect(line.speakerEn.trim()).not.toBe('');
      }
      // Konuşmacılar sırayla konuşur (aynı kişi art arda iki replik söylemez).
      intro.dialogue.slice(1).forEach((line, index) => expect(line.speakerEn).not.toBe(intro.dialogue[index].speakerEn));
    }
  });

  it('örnek ve diyaloglar yalnızca o derse kadar öğretilmiş sözcükleri kullanır', () => {
    const unknown: string[] = [];
    for (const lesson of lessons) {
      const intro = getLessonIntro(lesson.id);
      const known = LEXICON.get(lesson.id)!;
      for (const item of [...(intro?.examples ?? []), ...(intro?.dialogue ?? [])]) {
        for (const token of tokens(item.serbian)) {
          if (!known.has(token) && !FUNCTION_WORDS.has(token) && !NAMES.has(token)) unknown.push(`${lesson.id}: ${token} (${item.serbian})`);
        }
      }
    }
    expect(unknown).toEqual([]);
  });

  it('diyalog dersin kendi kelimelerinden en az ikisini kullanır', () => {
    for (const lesson of lessons) {
      const text = getLessonIntro(lesson.id)!.dialogue.map((line) => line.serbian.toLowerCase()).join(' ');
      const textTokens = new Set(tokens(text));
      // Kelime ya sözlük biçimiyle (öbekse metinde aynen) ya da çekimli bir biçimiyle geçer.
      const used = lesson.wordIds.filter((id) => {
        const word = byId.get(id)!;
        const headword = tokens(word.serbian).join(' ');
        return ` ${tokens(text).join(' ')} `.includes(` ${headword} `) || inflectedForms(word).some((form) => textTokens.has(form.form));
      });
      expect({ lesson: lesson.id, enough: used.length >= 2 }).toEqual({ lesson: lesson.id, enough: true });
    }
  });

  it('giriş yalnızca var olan kelime derslerine bağlı', () => {
    const vocabularyIds = new Set(UNITS.flatMap((unit) => unit.lessons).filter((lesson) => lesson.kind === 'vocabulary').map((lesson) => lesson.id));
    expect(LESSON_INTRO_IDS.filter((id) => !vocabularyIds.has(id))).toEqual([]);
  });

  it('sözcük denetimi elle örneklerde doğru karar verir', () => {
    // u1_l2'de "hvala" henüz öğretilmedi (u1_l3'te geliyor); "laku" öğretildi.
    expect(LEXICON.get('u1_l2')!.has('hvala')).toBe(false);
    expect(LEXICON.get('u1_l2')!.has('laku')).toBe(true);
    expect(LEXICON.get('u1_l3')!.has('hvala')).toBe(true);
    // Lokativ dersinden önce "u" bilinmez, sonra bilinir.
    expect(LEXICON.get('u11_l8')!.has('u')).toBe(false);
    expect(LEXICON.get('u11_l9')!.has('u')).toBe(true);
    // Çekimli biçim: u6'dan sonra "imam" (imati) bilinir.
    expect(LEXICON.get('u1_l3')!.has('imam')).toBe(false);
  });

  it('dil incelemesinde düzeltilen cümleler (28 Kasım) elle yazılan biçimde kalır', () => {
    // Elle: tek, tamamlanmış eylem bitmiş görünüşle (pisala değil); at evcil hayvan, yabani hayvan örneği kurt.
    const lines = (id: string) => [...getLessonIntro(id)!.examples, ...getLessonIntro(id)!.dialogue].map((item) => item.serbian);
    expect(lines('u50_l4')).toContain('Da, i komentarisala sam.');
    expect(lines('u50_l4')).not.toContain('Da, i pisala sam komentar.');
    expect(lines('u53_l5')).toContain('Vuk je divlja životinja.');
    expect(lines('u53_l5').some((line) => line.startsWith('Konj je divlja'))).toBe(false);
  });
});
