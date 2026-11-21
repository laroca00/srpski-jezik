import { ALL_LESSONS, UNITS, getLessonById, getUnitById } from '@data/lessonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { DIALOGUES } from '@data/dialogueData';
import { STORIES } from '@data/storyData';

const VALID_WORD_IDS = new Set(INITIAL_VOCABULARY.map((word) => word.id));

describe('müfredat', () => {
  it('32 ünite ve 198 ders içerir', () => {
    expect(UNITS).toHaveLength(32);
    expect(ALL_LESSONS).toHaveLength(198);
  });

  it('ders id\'leri benzersizdir', () => {
    const ids = ALL_LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('her ders kendi ünitesine aittir', () => {
    for (const unit of UNITS) {
      for (const lesson of unit.lessons) {
        expect(lesson.unitId).toBe(unit.id);
        expect(getUnitById(lesson.unitId)?.id).toBe(unit.id);
      }
    }
  });

  it('getLessonById her dersi bulur', () => {
    for (const lesson of ALL_LESSONS) {
      expect(getLessonById(lesson.id)?.id).toBe(lesson.id);
    }
  });

  describe('kelime referansları', () => {
    it('geçersiz kelime id\'si yoktur', () => {
      const invalid = ALL_LESSONS.flatMap((lesson) =>
        lesson.wordIds.filter((id) => !VALID_WORD_IDS.has(id)).map((id) => `${lesson.id}: ${id}`),
      );
      expect(invalid).toEqual([]);
    });

    it('kelime listesinin tamamı en az bir derste geçer', () => {
      // Müfredat kapsamının tek güvencesi bu: yeni kelime eklenip derse
      // konmazsa ya da ders aralığı kayarsa burada yakalanır.
      const used = new Set(ALL_LESSONS.flatMap((lesson) => lesson.wordIds));
      const uncovered = [...VALID_WORD_IDS].filter((id) => !used.has(id));
      expect(uncovered).toEqual([]);
    });

    it('A1 listesi 984 kelime', () => {
      expect(INITIAL_VOCABULARY).toHaveLength(984);
    });

    it('aynı kelime iki kez eklenmez (yazılış + anlam); eşsesliler ayrı anlamla ayrı kimlik alır', () => {
      const seen = new Map<string, string>();
      const duplicates: string[] = [];
      for (const word of INITIAL_VOCABULARY) {
        const key = `${word.serbian.toLowerCase()}|${word.english.toLowerCase()}`;
        const previous = seen.get(key);
        if (previous) duplicates.push(`${previous} = ${word.id}`);
        seen.set(key, word.id);
      }
      expect(duplicates).toEqual([]);
    });

    it('kelime kimlikleri benzersiz ve kategorisinin önekini taşır', () => {
      expect(VALID_WORD_IDS.size).toBe(INITIAL_VOCABULARY.length);
      for (const word of INITIAL_VOCABULARY) expect(word.id.startsWith(`${word.category}_`)).toBe(true);
    });
  });

  describe('ders türleri', () => {
    it('dilbilgisi dersleri bir referans ekranına bağlıdır ve kelime taşımaz', () => {
      const grammar = ALL_LESSONS.filter((lesson) => lesson.kind === 'grammar');
      expect(grammar).toHaveLength(15);
      for (const lesson of grammar) {
        expect(lesson.grammarRoute).toBeDefined();
        expect(lesson.wordIds).toEqual([]);
      }
    });

    it('on beş dilbilgisi modülünün her biri müfredatta bir kez geçer', () => {
      const routes = ALL_LESSONS.filter((l) => l.kind === 'grammar').map((l) => l.grammarRoute).sort();
      expect(routes).toEqual(['Accusative', 'Adjective', 'Alphabet', 'Conjugation', 'Dative', 'Future', 'Gender', 'Genitive', 'Instrumental', 'Locative', 'Negation', 'Numbers', 'PastTense', 'Pronouns', 'Vocative']);
    });

    it('kelime ve tekrar dersleri boş değildir', () => {
      for (const lesson of ALL_LESSONS) {
        if (lesson.kind === 'grammar') continue;
        expect(lesson.wordIds.length).toBeGreaterThan(0);
      }
    });

    it('her diyalog ve hikâye müfredatta tam bir kez geçer', () => {
      const dialogueIds = ALL_LESSONS.filter((l) => l.kind === 'dialogue').map((l) => l.dialogueId);
      const storyIds = ALL_LESSONS.filter((l) => l.kind === 'story').map((l) => l.storyId);
      expect([...dialogueIds].sort()).toEqual(DIALOGUES.map((d) => d.id).sort());
      expect([...storyIds].sort()).toEqual(STORIES.map((s) => s.id).sort());
    });

    it('okuma dersinin kimliği yalnızca kendi türüne aittir', () => {
      for (const lesson of ALL_LESSONS) {
        expect(lesson.dialogueId !== undefined).toBe(lesson.kind === 'dialogue');
        expect(lesson.storyId !== undefined).toBe(lesson.kind === 'story');
      }
    });

    it('2-6. ünitelerde tekrardan hemen önce bir hikâye var, 7. ünitede her durum dersini diyaloğu izler', () => {
      for (const unit of UNITS.slice(1, 6)) {
        expect(unit.lessons[unit.lessons.length - 2].kind).toBe('story');
      }
      const cityKinds = UNITS[6].lessons.map((l) => l.kind);
      expect(cityKinds).toEqual(['vocabulary', 'dialogue', 'vocabulary', 'dialogue', 'vocabulary', 'dialogue', 'vocabulary', 'dialogue', 'review']);
    });

    it('her ünite bir tekrar dersiyle biter', () => {
      for (const unit of UNITS) {
        expect(unit.lessons[unit.lessons.length - 1].kind).toBe('review');
      }
    });
  });

  describe('sıralama', () => {
    it('ünite sırası 1\'den başlayıp artar', () => {
      expect(UNITS.map((u) => u.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]);
    });

    it('her ünitede ders sırası 1\'den başlayıp artar', () => {
      for (const unit of UNITS) {
        expect(unit.lessons.map((l) => l.order)).toEqual(unit.lessons.map((_, i) => i + 1));
      }
    });

    it('ALL_LESSONS ünite sırasını korur', () => {
      const expected = UNITS.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
      expect(ALL_LESSONS.map((lesson) => lesson.id)).toEqual(expected);
    });
  });

  it('her dersin başlığı ve açıklaması vardır', () => {
    for (const lesson of ALL_LESSONS) {
      expect(lesson.titleTr.trim()).not.toBe('');
      expect(lesson.descriptionTr.trim()).not.toBe('');
    }
  });
});
