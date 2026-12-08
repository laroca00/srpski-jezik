import { A2_FIRST_UNIT_ID, ALL_LESSONS, UNITS, getLessonById, getUnitById } from '@data/lessonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { DIALOGUES } from '@data/dialogueData';
import { STORIES } from '@data/storyData';
import { ROLEPLAY_SCENES } from '@data/roleplayData';

const VALID_WORD_IDS = new Set(INITIAL_VOCABULARY.map((word) => word.id));

describe('müfredat', () => {
  it('A1 / A2 bölümü: u1-u47 A1, A2 bölümü A2_FIRST_UNIT_ID ile başlar ve geri A1 dönmez', () => {
    expect(A2_FIRST_UNIT_ID).toBe('u48');
    const firstA2 = UNITS.findIndex((unit) => unit.id === A2_FIRST_UNIT_ID);
    UNITS.forEach((unit, index) => {
      const n = Number(unit.id.slice(1));
      if (n <= 47) expect(unit.level).toBe('A1');
      expect(unit.level).toBe(firstA2 >= 0 && index >= firstA2 ? 'A2' : 'A1');
    });
    expect(UNITS.find((unit) => unit.id === 'u34')?.level).toBe('A1');
  });

  it('kelimenin seviyesi ilk öğretildiği ünitenin seviyesidir', () => {
    const firstLevel = new Map<string, string>();
    for (const unit of UNITS) {
      for (const lesson of unit.lessons) {
        if (lesson.kind !== 'vocabulary') continue;
        for (const id of lesson.wordIds) if (!firstLevel.has(id)) firstLevel.set(id, unit.level);
      }
    }
    const mismatched = INITIAL_VOCABULARY.filter((word) => firstLevel.has(word.id) && firstLevel.get(word.id) !== word.level).map((word) => word.id);
    expect(mismatched).toEqual([]);
  });

  it('76 ünite ve 466 ders içerir', () => {
    expect(UNITS).toHaveLength(76);
    expect(ALL_LESSONS).toHaveLength(466);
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

    it('kelime listesi 3080 kelime (A1 1653 + A2 1427)', () => {
      expect(INITIAL_VOCABULARY).toHaveLength(3080);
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
      expect(grammar).toHaveLength(20);
      for (const lesson of grammar) {
        expect(lesson.grammarRoute).toBeDefined();
        expect(lesson.wordIds).toEqual([]);
      }
    });

    it('yirmi dilbilgisi modülünün her biri müfredatta bir kez geçer', () => {
      const routes = ALL_LESSONS.filter((l) => l.kind === 'grammar').map((l) => l.grammarRoute).sort();
      expect(routes).toEqual(['Accusative', 'Adjective', 'AdjectivePlural', 'Alphabet', 'CaseAgreement', 'Comparison', 'Conjugation', 'Dative', 'Future', 'Gender', 'Genitive', 'Instrumental', 'Locative', 'Negation', 'Numbers', 'PastTense', 'Plural', 'PluralCases', 'Pronouns', 'Vocative']);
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
        expect(lesson.roleplayId !== undefined).toBe(lesson.kind === 'roleplay');
      }
    });

    it('her rol yapma sahnesi müfredatta tam bir kez geçer', () => {
      const sceneIds = ALL_LESSONS.filter((l) => l.kind === 'roleplay').map((l) => l.roleplayId);
      expect([...sceneIds].sort()).toEqual(ROLEPLAY_SCENES.map((scene) => scene.id).sort());
    });

    it('rol yapma dersleri yalnızca 33. ünitede, 1-32. ünitelerin ardından (sahneler onların dilbilgisini kullanıyor)', () => {
      // Sabit liste elle yazıldı: sıra ve kimlikler bir kez verildi, değişmez.
      // u34 (çoğul) sonradan eklendi ve u33'ün ARDINDA: önüne konsaydı u33'ü
      // bitirmiş kullanıcıda u33 yeniden kilitlenirdi.
      // u35 (çoğulda hâller) ve u36 (çoğulda sıfat) da aynı nedenle sonda;
      // 23 Kasım'daki kelime üniteleri u37-u42 ve hâllerde sıfat ünitesi u43 de; 25 Kasım'da resmî işler u44, 26 Kasım'da duygular u45, yol tarifi u46 ve gün düzeni u47; 27 Kasım'da A2'nin ilk ünitesi iş hayatı u48; 28 Kasım'da okul ve üniversite u49, medya u50, ilişkiler u51, spor u52 ve çevre u53; 29 Kasım'da bayram ve gelenek u54, fiil görünüşü u55, hareket fiilleri u56, soyut kavramlar u57 ve derece / sıklık zarfları u58; 2300 planının ilk partisi yemek pişirme u59, ikinci partisi alışveriş 2 u60, üçüncü partisi internet ve telefon u61, dördüncü partisi kültür ve sanat u62, beşinci partisi sağlık 2 u63, altıncı ve son partisi seyahat 2 u64; 2 Aralık'ta insan vücudu u65; 3 Aralık'ta duygular ve karakter 2 u66, ev işleri u67, iş arama u68, resmî işler 2 u69, şehir altyapısı u70, coğrafya u71, hobiler u72, geniş aile u73, ev tamiri u74 ve Sırp mutfağı u75.
      expect(UNITS.map((unit) => unit.id).slice(-44)).toEqual(['u33', 'u34', 'u35', 'u36', 'u37', 'u38', 'u39', 'u40', 'u41', 'u42', 'u43', 'u44', 'u45', 'u46', 'u47', 'u48', 'u49', 'u50', 'u51', 'u52', 'u53', 'u54', 'u55', 'u56', 'u57', 'u58', 'u59', 'u60', 'u61', 'u62', 'u63', 'u64', 'u65', 'u66', 'u67', 'u68', 'u69', 'u70', 'u71', 'u72', 'u73', 'u74', 'u75', 'u76']);
      const last = UNITS[UNITS.length - 44];
      expect(last.lessons.map((l) => l.id)).toEqual([
        'u33_rp_cafe',
        'u33_rp_market',
        'u33_rp_taxi',
        'u33_rp_directions',
        'u33_rp_doctor',
        'u33_rp_hotel',
        'u33_rp_phone',
        'u33_l1',
      ]);
      for (const unit of UNITS.filter((item) => item.id !== 'u33')) {
        expect(unit.lessons.some((l) => l.kind === 'roleplay')).toBe(false);
      }
    });

    it('rol yapma dersinin kelimeleri sahnenin metninde geçer', () => {
      const missing: string[] = [];
      for (const lesson of ALL_LESSONS.filter((l) => l.kind === 'roleplay')) {
        const scene = ROLEPLAY_SCENES.find((item) => item.id === lesson.roleplayId);
        const text = (scene?.nodes ?? [])
          .flatMap((node) => [node.line.serbian, ...node.choices.map((choice) => choice.serbian)])
          .join(' ')
          .toLowerCase();
        for (const id of lesson.wordIds) {
          const form = (INITIAL_VOCABULARY.find((item) => item.id === id)?.serbian ?? id).toLowerCase().replace(/[?!]$/, '');
          if (!text.includes(form)) missing.push(`${lesson.id}: ${form}`);
        }
      }
      expect(missing).toEqual([]);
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
      expect(UNITS.map((u) => u.order)).toEqual(Array.from({ length: 76 }, (_, index) => index + 1));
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
