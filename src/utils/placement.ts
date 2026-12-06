import type { GrammarRoute } from '@/types/lesson';

/**
 * Seviye testi — saf puanlama. Soru üretimi placementService'te, ekran ayrı.
 *
 * Müfredat 14 kuşağa bölünür; her kuşaktan 2 soru (toplam 28,
 * `PLACEMENT_MAX_QUESTIONS`), kuşaklar sırayla sorulur. Test **ikinci yanlışta durur**: bir dikkatsizlik hoş görülür,
 * ikincisi "buradan sonrasını henüz bilmiyorsun" demektir. Yerleştirme, ikinci
 * yanlıştan ÖNCE bütün soruları cevaplanmış kuşakların sonuna kadardır; ikinci
 * yanlışın geldiği kuşak geçilmiş sayılmaz. Hiç yanlış ya da tek yanlışla bütün
 * sorular biterse 43. ünitenin sonuna kadar yerleşilir.
 *
 * 7 Aralık: u33-u43 eklendi. 33. ünite (rol yapma sahneleri, yeni dilbilgisi
 * yok) çoğul kuşağına (u34) girer: çoğulu geçen, sahneleri de geçmiş sayılır.
 * u37-u42 kelime üniteleri ara geçiş; hâllerde sıfat (u43) kuşağının kelime
 * sorusu onların kelimesinden gelir, kuşağı geçen u43'ün sonuna yerleşir.
 */

/** Test bu kadar yanlışta durur. */
export const PLACEMENT_STOP_AFTER_WRONG = 2;

/** Her kuşaktan sorulan soru sayısı. */
export const PLACEMENT_QUESTIONS_PER_BAND = 2;

export interface PlacementBand {
  /** Kuşaktaki üniteler, müfredat sırasıyla. Kuşak geçilince sonuncusunun sonuna kadar tamamlanır. */
  unitIds: string[];
  /** Kuşakta öğretilen dilbilgisi konuları; dilbilgisi sorusu bunlardan seçilir. */
  grammar: GrammarRoute[];
}

/**
 * Elle yazıldı (müfredattan türetilmedi): sınırlar dilbilgisi konularının
 * geldiği yerlere göre seçildi, böylece her kuşağın sorusu o kuşakta yeni olan
 * şeyi sınar. Kelimesiz kuşaklarda (yalnızca dilbilgisi üniteleri) iki soru da
 * dilbilgisindendir; dilbilgisiz kuşaklarda iki soru da kelimedendir.
 */
export const PLACEMENT_BANDS: readonly PlacementBand[] = [
  { unitIds: ['u1', 'u2', 'u3'], grammar: ['Alphabet', 'Conjugation'] },
  { unitIds: ['u4', 'u5', 'u6'], grammar: ['Gender', 'Accusative', 'PastTense'] },
  { unitIds: ['u7', 'u8', 'u9'], grammar: ['Adjective'] },
  { unitIds: ['u10', 'u11'], grammar: ['Locative'] },
  { unitIds: ['u12', 'u13'], grammar: ['Genitive', 'Instrumental'] },
  { unitIds: ['u14', 'u15', 'u16', 'u17'], grammar: ['Dative'] },
  { unitIds: ['u18', 'u19', 'u20', 'u21'], grammar: [] },
  { unitIds: ['u22', 'u23', 'u24', 'u25', 'u26', 'u27'], grammar: [] },
  { unitIds: ['u28', 'u29', 'u30'], grammar: ['Vocative', 'Future', 'Pronouns'] },
  { unitIds: ['u31', 'u32'], grammar: ['Numbers', 'Negation'] },
  { unitIds: ['u33', 'u34'], grammar: ['Plural'] },
  { unitIds: ['u35'], grammar: ['PluralCases'] },
  { unitIds: ['u36'], grammar: ['AdjectivePlural'] },
  { unitIds: ['u37', 'u38', 'u39', 'u40', 'u41', 'u42', 'u43'], grammar: ['CaseAgreement'] },
];

/** Testin en fazla soru sayısı; ekrandaki "En fazla N soru" buradan. */
export const PLACEMENT_MAX_QUESTIONS = PLACEMENT_BANDS.length * PLACEMENT_QUESTIONS_PER_BAND;

export interface PlacementProgress {
  /** Test bitti mi (ikinci yanlış ya da bütün sorular). */
  done: boolean;
  /** Bitmediyse sıradaki sorunun kuşağı (0'dan). */
  nextBand: number | null;
  /** Bütün soruları ikinci yanlıştan önce cevaplanmış kuşak sayısı (baştan, ardışık). */
  passedBands: number;
  wrong: number;
  answered: number;
}

/**
 * Cevaplar (sırayla, doğru = true) → testin durumu. Durum tutulmaz, her
 * seferinde cevap listesinden hesaplanır; ekran yalnızca listeyi büyütür.
 * İkinci yanlıştan sonra gelen cevaplar yok sayılır.
 */
export function placementProgress(answers: readonly boolean[], bandSizes: readonly number[]): PlacementProgress {
  const total = bandSizes.reduce((sum, size) => sum + size, 0);
  let wrong = 0;
  let answered = 0;
  for (const correct of answers) {
    if (answered >= total) break;
    answered += 1;
    if (!correct) wrong += 1;
    if (wrong >= PLACEMENT_STOP_AFTER_WRONG) break;
  }

  const stopped = wrong >= PLACEMENT_STOP_AFTER_WRONG;
  // İkinci yanlışın sorusu, geldiği kuşağı geçilmemiş bırakır.
  const fullyAnswered = stopped ? answered - 1 : answered;
  let passedBands = 0;
  let consumed = 0;
  for (const size of bandSizes) {
    if (consumed + size > fullyAnswered) break;
    consumed += size;
    passedBands += 1;
  }

  const done = stopped || answered >= total;
  let nextBand: number | null = null;
  if (!done) {
    let start = 0;
    nextBand = bandSizes.findIndex((size) => {
      const inBand = answered < start + size;
      start += size;
      return inBand;
    });
  }
  return { done, nextBand, passedBands, wrong, answered };
}

/**
 * Yerleştirmenin son ünitesi: geçilen son kuşağın son ünitesi. Hiçbir kuşak
 * geçilmediyse null (hiçbir ders tamamlanmaz, kullanıcı baştan başlar).
 */
export function placementUnitId(passedBands: number, bands: readonly PlacementBand[] = PLACEMENT_BANDS): string | null {
  if (passedBands <= 0) return null;
  const band = bands[Math.min(passedBands, bands.length) - 1];
  return band.unitIds[band.unitIds.length - 1];
}

export type PlacementQuestionSource = 'vocabulary' | 'grammar';

/**
 * Kuşağın iki sorusunun kaynağı: kelimesi ve dilbilgisi olan kuşakta bir
 * kelime + bir dilbilgisi (önce kelime: kuşağa yumuşak giriş); yalnızca biri
 * varsa ikisi de ondan. İkisi de yoksa boş (müfredat testi bunu yasaklar).
 */
export function bandQuestionSources(band: PlacementBand, hasVocabulary: boolean): PlacementQuestionSource[] {
  const hasGrammar = band.grammar.length > 0;
  if (hasVocabulary && hasGrammar) return ['vocabulary', 'grammar'];
  if (hasVocabulary) return ['vocabulary', 'vocabulary'];
  if (hasGrammar) return ['grammar', 'grammar'];
  return [];
}

/**
 * Sonuç ekranında "N. üniteden başlıyorsun": yerleştirilen ünitenin bir
 * sonrası. Yerleştirme yoksa (null) ilk ünite. Yerleştirilen ünite listede
 * yoksa ya da son üniteyse null (gösterilecek bir başlangıç yok).
 */
export function placementStartUnitId(placedUnitId: string | null, unitIds: readonly string[]): string | null {
  if (placedUnitId === null) return unitIds[0] ?? null;
  const index = unitIds.indexOf(placedUnitId);
  if (index < 0) return null;
  return unitIds[index + 1] ?? null;
}
