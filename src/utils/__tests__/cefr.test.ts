import type { Unit } from '@/types/lesson';
import type { VocabularyLevel } from '@/types/vocabulary';
import { groupByLevel, levelAtIndex } from '@utils/cefr';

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
