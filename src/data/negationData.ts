import type { Person } from '@/types/grammar';

/**
 * Olumsuzluk ve soru: elle yazılmış küçük tablolar. Kural YOK, bilinçli:
 * yalnızca üç fiil olumsuzlukla kaynaşır ve biçimleri düzensiz
 * (sam → nisam, imam → nemam, hoću → neću). Öteki her fiil ayrı yazılan
 * "ne" alır: ne govorim, ne mogu, ne znam (*neznam yaygın bir yazım hatası).
 *
 * Anahtar wordId: biti = verbs_001, imati = verbs_002, hteti = verbs_026.
 */
export const BITI_ID = 'verbs_001';
export const IMATI_ID = 'verbs_002';
export const HTETI_ID = 'verbs_026';

/** Olumsuzlukla kaynaşan üç fiilin olumsuz şimdiki zamanı. */
export const FUSED_NEGATIVES: Readonly<Record<string, Readonly<Record<Person, string>>>> = {
  [BITI_ID]: { ja: 'nisam', ti: 'nisi', on: 'nije', mi: 'nismo', vi: 'niste', oni: 'nisu' },
  [IMATI_ID]: { ja: 'nemam', ti: 'nemaš', on: 'nema', mi: 'nemamo', vi: 'nemate', oni: 'nemaju' },
  [HTETI_ID]: { ja: 'neću', ti: 'nećeš', on: 'neće', mi: 'nećemo', vi: 'nećete', oni: 'neće' },
};

/**
 * Biti'nin uzun (vurgulu) biçimi: kısa cevapta ve soruda "li" ile.
 * "Jesi li umoran? — Jesam." 3. tekil soruda "je li" (Je li on ovde?),
 * kısa cevapta "jeste" (Da, jeste).
 */
export const BITI_LONG: Readonly<Record<Person, string>> = {
  ja: 'jesam', ti: 'jesi', on: 'jeste', mi: 'jesmo', vi: 'jeste', oni: 'jesu',
};

/** Soruda biti + li: 3. tekilde kısa "je li", ötekilerde uzun biçim. */
export const BITI_QUESTION: Readonly<Record<Person, string>> = {
  ja: 'jesam li', ti: 'jesi li', on: 'je li', mi: 'jesmo li', vi: 'jeste li', oni: 'jesu li',
};
