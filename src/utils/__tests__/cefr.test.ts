import type { Unit } from '@/types/lesson';
import type { VocabularyLevel } from '@/types/vocabulary';
import { groupByLevel, levelAtIndex, levelCoverage } from '@utils/cefr';
import { UNITS } from '@data/lessonData';
import { INITIAL_VOCABULARY } from '@data/initialData';

const unit = (id: string, level: VocabularyLevel): Unit => ({
  id,
  order: 0,
  titleTr: id,
  titleEn: id,
  subtitleTr: '',
  subtitleEn: '',
  icon: 'book-outline',
  color: 'unused',
  level,
  lessons: [],
});

const ids = (sections: ReturnType<typeof groupByLevel<Unit>>) => sections.map((s) => [s.level, s.items.map((u) => u.id)]);

describe('A1 / A2 bölümleri', () => {
  it('yalnızca A1 varken tek bölüm döner', () => {
    const units = [unit('u1', 'A1'), unit('u2', 'A1')];
    expect(ids(groupByLevel(units, (u) => u))).toEqual([['A1', ['u1', 'u2']]]);
  });

  it('seviye değiştiği yerde yeni bölüm açılır, sıra korunur', () => {
    const units = [unit('u46', 'A1'), unit('u47', 'A1'), unit('u48', 'A2'), unit('u49', 'A2')];
    expect(ids(groupByLevel(units, (u) => u))).toEqual([
      ['A1', ['u46', 'u47']],
      ['A2', ['u48', 'u49']],
    ]);
  });

  it('boş liste boş bölüm listesi verir; durum nesneleri de gruplanır', () => {
    expect(groupByLevel([], (u: Unit) => u)).toEqual([]);
    const states = [{ unit: unit('u1', 'A1') }, { unit: unit('u48', 'A2') }];
    expect(groupByLevel(states, (s) => s.unit).map((s) => s.items.length)).toEqual([1, 1]);
  });

  it('A2 ilk üniteden başlar; A2 ünitesi yoksa hepsi A1', () => {
    expect([0, 46, 47, 48, 60].map((i) => levelAtIndex(i, 47))).toEqual(['A1', 'A1', 'A2', 'A2', 'A2']);
    expect([0, 46, 47].map((i) => levelAtIndex(i, -1))).toEqual(['A1', 'A1', 'A1']);
  });
});

describe('seviye kapsamı (İlerleme paneli)', () => {
  const lesson = (id: string) => ({ id }) as Unit['lessons'][number];
  const units = [
    { ...unit('u1', 'A1'), lessons: [lesson('u1_l1'), lesson('u1_l2')] },
    { ...unit('u48', 'A2'), lessons: [lesson('u48_l1'), lesson('u48_l2'), lesson('u48_l3')] },
  ];
  const words = [
    { id: 'a', level: 'A1' as const },
    { id: 'b', level: 'A1' as const },
    { id: 'c', level: 'A2' as const },
    { id: 'd', level: 'A2' as const },
    { id: 'e', level: 'A2' as const },
  ];

  it('kelime ve dersleri yalnızca kendi seviyesinde sayar', () => {
    const learned = ['a', 'c'];
    const done = ['u1_l1', 'u1_l2', 'u48_l2'];
    expect(levelCoverage('A1', words, units, learned, done)).toEqual({ level: 'A1', learnedWords: 1, totalWords: 2, completedLessons: 2, totalLessons: 2 });
    expect(levelCoverage('A2', words, units, learned, done)).toEqual({ level: 'A2', learnedWords: 1, totalWords: 3, completedLessons: 1, totalLessons: 3 });
  });

  it('bilinmeyen ve tekrarlanan kimlikler sayılmaz', () => {
    const coverage = levelCoverage('A2', words, units, ['c', 'c', 'zzz'], ['u48_l1', 'u48_l1', 'u99_l1']);
    expect(coverage.learnedWords).toBe(1);
    expect(coverage.completedLessons).toBe(1);
  });

  it('içeriği olmayan seviye sıfır toplam verir', () => {
    expect(levelCoverage('A2', words.slice(0, 2), units.slice(0, 1), [], [])).toEqual({ level: 'A2', learnedWords: 0, totalWords: 0, completedLessons: 0, totalLessons: 0 });
  });

  it('bugünkü müfredatta A2 = 48-74. üniteler: 1317 kelime, 159 ders', () => {
    const a2 = levelCoverage('A2', INITIAL_VOCABULARY, UNITS, [], []);
    expect([a2.totalWords, a2.totalLessons]).toEqual([1317, 159]);
    const a1 = levelCoverage('A1', INITIAL_VOCABULARY, UNITS, [], []);
    expect(a1.totalWords + a2.totalWords).toBe(INITIAL_VOCABULARY.length);
  });
});
