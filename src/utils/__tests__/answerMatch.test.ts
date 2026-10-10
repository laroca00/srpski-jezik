import { gradeConjugatedForm, gradeTypedAnswer, isAcceptedGrade, levenshtein, stripDiacritics } from '@utils/answerMatch';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { CONJUGATIONS } from '@data/conjugationData';

describe('yazma cevabı puanlama', () => {
  it('birebir yazımı tanır; büyük harf, boşluk ve sondaki noktalama önemsizdir', () => {
    expect(gradeTypedAnswer('Zdravo', 'Zdravo')).toBe('exact');
    expect(gradeTypedAnswer('  zdravo! ', 'Zdravo')).toBe('exact');
    expect(gradeTypedAnswer('dobar   dan', 'Dobar dan')).toBe('exact');
  });

  it('eksik işaretleri "neredeyse doğru" sayar', () => {
    expect(gradeTypedAnswer('cao', 'Ćao')).toBe('diacritics');
    expect(gradeTypedAnswer('secer', 'Šećer')).toBe('diacritics');
    expect(gradeTypedAnswer('frizider', 'Frižider')).toBe('diacritics');
  });

  it('đ için hem "dj" hem "d" kabul edilir', () => {
    expect(gradeTypedAnswer('dodjem', 'dođem')).toBe('diacritics');
    expect(gradeTypedAnswer('dodem', 'dođem')).toBe('diacritics');
  });

  it('Kiril yazılan doğru cevap doğrudur', () => {
    expect(gradeTypedAnswer('Ћао', 'Ćao')).toBe('exact');
    expect(gradeTypedAnswer('хвала', 'Hvala')).toBe('exact');
  });

  it('uzun kelimede tek harf hatasını tolere eder', () => {
    expect(gradeTypedAnswer('televizr', 'Televizor')).toBe('typo');
    expect(gradeTypedAnswer('kompjutr', 'Kompjuter')).toBe('typo');
  });

  it('kısa kelimede tek harf farkı yanlıştır (başka kelime olabilir)', () => {
    expect(gradeTypedAnswer('sol', 'Sok')).toBe('wrong');
    expect(gradeTypedAnswer('da', 'Ne')).toBe('wrong');
  });

  it('boş ya da alakasız cevap yanlıştır', () => {
    expect(gradeTypedAnswer('', 'Hleb')).toBe('wrong');
    expect(gradeTypedAnswer('   ', 'Hleb')).toBe('wrong');
    expect(gradeTypedAnswer('voda', 'Hleb')).toBe('wrong');
    expect(isAcceptedGrade('wrong')).toBe(false);
    expect(isAcceptedGrade('diacritics')).toBe(true);
  });

  it('130 kelimenin her biri kendi yazımıyla ve işaretsiz hâliyle kabul edilir', () => {
    const broken = INITIAL_VOCABULARY.filter(
      (word) =>
        gradeTypedAnswer(word.serbian, word.serbian) !== 'exact' ||
        !isAcceptedGrade(gradeTypedAnswer(stripDiacritics(word.serbian.toLowerCase()), word.serbian)),
    );
    expect(broken.map((word) => word.serbian)).toEqual([]);
  });

  it('levenshtein mesafesi', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('same', 'same')).toBe(0);
  });
});

describe('gradeConjugatedForm', () => {
  it('işaret eksikliğini kabul eder, zamiri atar', () => {
    expect(gradeConjugatedForm('govoris', 'govoriš')).toBe('diacritics');
    expect(gradeConjugatedForm('Ja govorim', 'govorim')).toBe('exact');
    expect(gradeConjugatedForm('oni idu', 'idu')).toBe('exact');
  });

  it('yazım hatası toleransı yok: tek harf başka kişi demek', () => {
    expect(gradeConjugatedForm('govori', 'govorim')).toBe('wrong');
    expect(gradeConjugatedForm('govorimo', 'govorim')).toBe('wrong');
  });

  it('40 fiilin hiçbir biçimi aynı fiilin BAŞKA bir biçimi yerine kabul edilmez', () => {
    for (const verb of CONJUGATIONS) {
      const forms = Object.values(verb.forms);
      for (const given of forms) {
        for (const expected of forms) {
          if (given === expected) continue;
          expect([verb.infinitive, given, expected, isAcceptedGrade(gradeConjugatedForm(given, expected))]).toEqual([
            verb.infinitive,
            given,
            expected,
            false,
          ]);
        }
      }
    }
  });
});
