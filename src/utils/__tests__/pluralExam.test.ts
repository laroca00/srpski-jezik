import { examPluralDistractors, pluralNounFor } from '@utils/plural';
import { PLURAL_FRAMES, PLURAL_OBLIQUE_FRAMES } from '@data/pluralData';
import { generateTopicExam } from '@services/topicExamService';
import { topicExamLength } from '@utils/topicExam';
import { INITIAL_VOCABULARY } from '@data/initialData';

/**
 * Çoğul konu sınavları (Ö4). Bağımsız tablo: bir kalıba konunca doğru Sırpça
 * cümle veren tekil biçimler dilbilgisinden elle yazıldı (Vidim sto, Pričamo o
 * prijatelju, Pričam sa prijateljem); sınavın şıklarında hiçbiri olmamalı.
 */
const noun = (id: string) => pluralNounFor(id)!;

describe('examPluralDistractors — elle yazılmış tablo', () => {
  it('akuzatif kalıbında tekil ve çoğul genitif yok: "Vidim sto." / "Kupujem knjigu." doğru cümle', () => {
    const sto = examPluralDistractors(noun('objects_006'), 'accusative');
    expect(sto).not.toContain('sto');
    expect(sto).not.toContain('stolova');
    expect(sto).toEqual(expect.arrayContaining(['stolovi', 'stolom']));
    const knjiga = examPluralDistractors(noun('objects_003'), 'accusative');
    for (const form of ['knjiga', 'knjigu']) expect(knjiga).not.toContain(form);
    expect(knjiga).toContain('knjigom');
  });

  it('yalın kalıbında ("Ovo su ___.") tekil biçimler kalır: çoğul fiille hepsi yanlış', () => {
    expect(examPluralDistractors(noun('objects_003'), 'nominative')).toEqual(expect.arrayContaining(['knjiga', 'knjigu']));
    expect(examPluralDistractors(noun('objects_006'), 'nominative')).toEqual(expect.arrayContaining(['sto', 'stolove']));
  });

  it('datif-lokativte ve instrumentalde aynı hâlin tekili yok', () => {
    const dative = examPluralDistractors(noun('family_014'), 'dativeLocative');
    expect(dative).not.toContain('prijatelju');
    expect(dative).toEqual(expect.arrayContaining(['prijatelji', 'prijatelje']));
    const instrumental = examPluralDistractors(noun('family_014'), 'instrumental');
    expect(instrumental).not.toContain('prijateljem');
    expect(instrumental).toContain('prijatelji');
    expect(examPluralDistractors(noun('places_001'), 'dativeLocative')).not.toContain('gradu');
  });
});

const ACCUSATIVE_TEMPLATES = new Set(PLURAL_FRAMES.filter((frame) => frame.case === 'accusative').map((frame) => frame.template));
const OBLIQUE_TEMPLATES = new Set(PLURAL_OBLIQUE_FRAMES.map((frame) => frame.template));
const singularOf = (wordId: string) => INITIAL_VOCABULARY.find((word) => word.id === wordId)!.serbian.toLowerCase();

describe.each(['Plural', 'PluralCases'] as const)('%s konu sınavı, 200 üretim × iki dil', (route) => {
  const runs = (['tr', 'en'] as const).flatMap((language) =>
    Array.from({ length: 100 }, () => generateTopicExam(route, language).flatMap((group) => group.questions)),
  );

  it('her üretimde plan dolar, her isim bir kez', () => {
    for (const exam of runs) {
      expect(exam).toHaveLength(topicExamLength(route));
      const ids = exam.map((question) => question.word.id);
      expect(ids.length - new Set(ids).size).toBe(0);
    }
  });

  it('akuzatif kalıbında tekil yalın şık yok (bağlam sorusunda "Vidim sto." de doğru olurdu)', () => {
    for (const question of runs.flat()) {
      if (question.type !== 'plural' || !ACCUSATIVE_TEMPLATES.has(question.contextSentence ?? '')) continue;
      expect(question.options).not.toContain(singularOf(question.word.id));
    }
  });

  it('önerme ve hata bulmada gösterilen yanlış cümle tekil isimle kurulmaz', () => {
    for (const question of runs.flat()) {
      const shown =
        question.type === 'error_spot' ? question.correctAnswer : question.type === 'true_false' && question.correctAnswer !== question.options[0] ? question.contextSentence : null;
      if (!shown) continue;
      const words = shown.split(' ');
      const lastWord = words.pop()!.replace(/[.?]$/, '');
      const template = `${[...words, '___'].join(' ')}${shown.slice(-1)}`;
      // Yalın kalıbında ("Ovo su šljiva.") tekil zaten yanlış cümle; yalnız akuzatif ve eğik kalıplar.
      if (!ACCUSATIVE_TEMPLATES.has(template) && !OBLIQUE_TEMPLATES.has(template)) continue;
      expect([shown, lastWord === singularOf(question.word.id)]).toEqual([shown, false]);
    }
  });

  it('şıklı sorularda boş / tekrarlanan şık yok, doğru cevap şıklarda, açıklama var', () => {
    for (const question of runs.flat()) {
      expect(question.explanation).toBeTruthy();
      if (question.typed) continue;
      expect(new Set(question.options).size).toBe(question.options.length);
      expect(question.options.every((option) => option.trim().length > 0)).toBe(true);
      expect(question.options).toContain(question.correctAnswer);
    }
  });

  if (route === 'PluralCases') {
    it('datif-lokativ / instrumental kalıbında aynı hâlin tekili şık değil (prijatelju, prijateljem)', () => {
      const families = runs.flat().filter((question) => question.word.id === 'family_014' && OBLIQUE_TEMPLATES.has(question.contextSentence ?? ''));
      for (const question of families) for (const form of ['prijatelju', 'prijateljem']) expect(question.options).not.toContain(form);
    });
  }
});
