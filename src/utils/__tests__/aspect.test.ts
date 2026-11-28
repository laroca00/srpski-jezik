import { INITIAL_VOCABULARY } from '@data/initialData';
import { buildQuizOptions, generateQuizGroups } from '@services/quizService';
import { aspectPairKey, aspectPartners, areAspectPartners } from '@utils/aspect';
import { meaningOf } from '@utils/localize';

/**
 * Görünüş çiftleri (29 Kasım, `aspect` partisi). Bağımsız tablo elle yazıldı:
 * her satır [yeni kelime, eşi]. Eşler Sırpça bilgisinden seçildi, etiketten okunmadı.
 */
const PAIRS: readonly [string, string, string][] = [
  ['aspect_001', 'verbs_015', 'napisati / pisati'],
  ['aspect_002', 'verbs_014', 'pročitati / čitati'],
  ['aspect_003', 'verbs_013', 'naučiti / učiti'],
  ['aspect_004', 'actions_025', 'nacrtati / crtati'],
  ['aspect_005', 'actions_055', 'prevesti / prevoditi'],
  ['aspect_006', 'actions_020', 'objašnjavati / objasniti'],
  ['aspect_007', 'actions_019', 'odgovarati / odgovoriti'],
  ['aspect_008', 'moreverbs_030', 'rešavati / rešiti'],
  ['aspect_009', 'aspect_010', 'ispričati / pričati'],
  ['aspect_011', 'verbs_004', 'pojesti / jesti'],
  ['aspect_012', 'verbs_005', 'popiti / piti'],
  ['aspect_013', 'verbs_039', 'skuvati / kuvati'],
  ['aspect_014', 'actions_009', 'oprati / prati'],
  ['aspect_015', 'moreverbs_012', 'spremiti / spremati'],
  ['aspect_016', 'verbs_019', 'kupiti / kupovati'],
  ['aspect_017', 'actions_013', 'prodati / prodavati'],
  ['aspect_018', 'verbs_025', 'napraviti / praviti'],
  ['aspect_019', 'verbs_007', 'uraditi / raditi'],
  ['aspect_020', 'moreverbs_021', 'popravljati / popraviti'],
  ['aspect_021', 'verbs_029', 'davati / dati'],
  ['aspect_022', 'verbs_030', 'uzimati / uzeti'],
  ['aspect_023', 'moreverbs_023', 'stavljati / staviti'],
  ['aspect_024', 'actions_034', 'slati / poslati'],
  ['aspect_025', 'errands_038', 'vraćati / vratiti'],
  ['aspect_026', 'actions_035', 'dobijati / dobiti'],
  ['aspect_027', 'aspect_028', 'ostaviti / ostavljati'],
  ['aspect_029', 'actions_016', 'nalaziti / naći'],
  ['aspect_030', 'actions_017', 'gubiti / izgubiti'],
  ['aspect_031', 'actions_021', 'počinjati / početi'],
  ['aspect_032', 'actions_022', 'završavati / završiti'],
  ['aspect_033', 'moreverbs_004', 'odlučivati / odlučiti'],
  ['aspect_034', 'actions_038', 'zaboravljati / zaboraviti'],
  ['aspect_035', 'actions_039', 'setiti se / sećati se'],
  ['aspect_036', 'verbs_035', 'otvarati / otvoriti'],
  ['aspect_037', 'verbs_036', 'zatvarati / zatvoriti'],
  ['aspect_038', 'verbs_018', 'pogledati / gledati'],
  ['aspect_039', 'verbs_032', 'sačekati / čekati'],
  ['aspect_040', 'moreverbs_044', 'zakasniti / kasniti'],
  ['aspect_041', 'actions_011', 'pomoći / pomagati'],
  ['aspect_042', 'verbs_021', 'dolaziti / doći'],
  ['aspect_043', 'moreverbs_052', 'pozivati / pozvati'],
  ['aspect_044', 'moreverbs_003', 'posećivati / posetiti'],
  ['aspect_045', 'actions_037', 'pokazivati / pokazati'],
  ['aspect_047', 'actions_006', 'ustati / ustajati'],
  ['aspect_048', 'actions_007', 'obući se / oblačiti se'],
  ['aspect_049', 'actions_008', 'istuširati se / tuširati se'],
  ['aspect_050', 'actions_023', 'otpevati / pevati'],
  // 29 Kasım: motion partisi (hareket fiillerinin görünüş eşleri).
  ['motion_001', 'actions_031', 'ulaziti / ući'],
  ['motion_002', 'actions_033', 'odlaziti / otići'],
  ['motion_003', 'directions_024', 'prelaziti / preći'],
  ['motion_004', 'directions_025', 'prolaziti / proći'],
  ['motion_005', 'directions_028', 'silaziti / sići'],
  ['motion_006', 'directions_029', 'stizati / stići'],
  ['motion_007', 'actions_030', 'vraćati se / vratiti se'],
  ['motion_008', 'motion_009', 'prilaziti / prići'],
  ['motion_010', 'motion_011', 'obilaziti / obići'],
  ['motion_012', 'motion_013', 'polaziti / poći'],
  ['motion_016', 'motion_017', 'popeti se / penjati se'],
  ['motion_019', 'actions_003', 'prošetati / šetati'],
  ['motion_021', 'actions_052', 'donositi / doneti'],
  ['motion_022', 'motion_023', 'odneti / odnositi'],
  ['motion_024', 'motion_025', 'preneti / prenositi'],
  ['motion_028', 'motion_029', 'dovesti / dovoditi'],
  ['motion_030', 'directions_031', 'odvoziti / odvesti'],
  ['actions_032', 'routine_027', 'izaći / izlaziti'],
];

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const wordOf = (id: string) => {
  const word = byId.get(id);
  if (!word) throw new Error(`Kelime yok: ${id}`);
  return word;
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('görünüş çiftleri (aspect)', () => {
  it.each(PAIRS)('%s ile %s birbirinin tek eşi (%s)', (a, b) => {
    expect(aspectPartners(wordOf(a), INITIAL_VOCABULARY).map((word) => word.id)).toEqual([b]);
    expect(aspectPartners(wordOf(b), INITIAL_VOCABULARY).map((word) => word.id)).toEqual([a]);
  });

  it('etiketli kelimelerin tamamı tablodaki çiftlerden (fazladan etiket yok)', () => {
    const tagged = INITIAL_VOCABULARY.filter((word) => aspectPairKey(word) !== null).map((word) => word.id).sort();
    expect(tagged).toEqual(PAIRS.flatMap(([a, b]) => [a, b]).sort());
  });

  it('sesti çiftsiz: eşi sedati, sedeti ise durum fiili (oturuyor olmak)', () => {
    expect(aspectPairKey(wordOf('aspect_046'))).toBeNull();
    expect(aspectPartners(wordOf('aspect_046'), INITIAL_VOCABULARY)).toEqual([]);
  });

  it('kelime kendi eşi değil; farklı çiftler eş değil', () => {
    expect(areAspectPartners(wordOf('aspect_001'), wordOf('aspect_001'))).toBe(false);
    expect(areAspectPartners(wordOf('aspect_001'), wordOf('aspect_002'))).toBe(false);
    expect(areAspectPartners(wordOf('verbs_015'), wordOf('aspect_001'))).toBe(true);
  });

  it('çiftin iki üyesi aynı soruda şık olmaz (200 üretim × iki dil)', () => {
    // Havuz yalnızca çiftlerden: filtre olmasa her soruda eşin çeldirici olma ihtimali yüksek.
    const pool = PAIRS.slice(0, 6).flatMap(([a, b]) => [wordOf(a), wordOf(b)]);
    const broken: string[] = [];
    for (const language of ['tr', 'en'] as const) {
      for (let i = 0; i < 200; i++) {
        const spy = jest.spyOn(Math, 'random').mockImplementation(mulberry32(i + 1));
        try {
          const groups = generateQuizGroups(pool, buildQuizOptions(pool, 'both', { language, level: (i % 5) + 1 }));
          for (const question of groups.flatMap((group) => group.questions)) {
            const words = question.options
              .map((option) => pool.find((word) => word.serbian === option || meaningOf(word, language) === option))
              .filter((word): word is NonNullable<typeof word> => word !== undefined);
            const keys = words.map((word) => aspectPairKey(word));
            if (new Set(keys).size !== keys.length) broken.push(`${language} ${question.type} ${question.word.serbian}: ${question.options.join(' | ')}`);
          }
        } finally {
          spy.mockRestore();
        }
      }
    }
    expect(broken).toEqual([]);
  });
});
