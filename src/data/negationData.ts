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

/**
 * Olumsuzluk ve soru kalıpları (soru tipi ve kural ekranı). Hepsi elle
 * seçildi: her kalıp yalnızca kendi fiili ve kişisiyle anlamlı.
 *
 * - `negative`: boşluğa olumsuz biçim (Ja ___ umoran → nisam);
 * - `li`: boşluğa "fiil + li" başı (___ vi srpski? → Govorite li);
 * - `da_li`: boşluğa "Da li + se + fiil" (yalnızca dönüşlü fiiller: asıl tuzak se'nin yeri);
 * - `wh`: soru kelimesinden sonra fiil, "li" yok (Gde ___? → si).
 *
 * Şıklar kişi değiştirerek kurulduğu için `negative` ve `li` kalıplarında
 * özne açıkça yazılı ya da sorudan belli ("Jesi li umoran? — Ne, ___.").
 * Öznesiz `da_li` / `wh` kalıplarında şıklar yalnızca sıra hatasıdır, kişi değişmez:
 * "Gde ___?" sorusunda "je" de doğru olurdu.
 */
export type NegationKind = 'negative' | 'li' | 'da_li' | 'wh';

/**
 * Kuralların ihtiyaç duyduğu kısım: tür, fiil, kişi, boşluklu cümle. Konu sınavı
 * (Ö3) bunu örnek cümleden de kurar ("Ja ___ autobus." → ne čekam); çevirisi yok.
 */
export interface NegationSlot {
  kind: NegationKind;
  verbId: string;
  person: Person;
  /** Boşluklu cümle; boşluk cümle başındaysa cevap büyük harfle başlar. */
  sentence: string;
}

export interface NegationFrame extends NegationSlot {
  turkish: string;
  english: string;
}

export const NEGATION_FRAMES: readonly NegationFrame[] = [
  { kind: 'negative', verbId: BITI_ID, person: 'ja', sentence: 'Ne, ja ___ umoran.', turkish: 'Hayır, yorgun değilim.', english: 'No, I’m not tired.' },
  { kind: 'negative', verbId: BITI_ID, person: 'on', sentence: 'Marko ___ kod kuće.', turkish: 'Marko evde değil.', english: 'Marko isn’t at home.' },
  { kind: 'negative', verbId: BITI_ID, person: 'mi', sentence: 'Mi ___ gladni.', turkish: 'Aç değiliz.', english: 'We aren’t hungry.' },
  { kind: 'negative', verbId: IMATI_ID, person: 'ja', sentence: 'Izvini, ja ___ vremena.', turkish: 'Kusura bakma, vaktim yok.', english: 'Sorry, I don’t have time.' },
  { kind: 'negative', verbId: IMATI_ID, person: 'mi', sentence: 'Mi ___ novca.', turkish: 'Paramız yok.', english: 'We don’t have any money.' },
  { kind: 'negative', verbId: HTETI_ID, person: 'ja', sentence: 'Hvala, ja ___ kafu.', turkish: 'Teşekkürler, kahve istemiyorum.', english: 'Thanks, I don’t want coffee.' },
  { kind: 'negative', verbId: HTETI_ID, person: 'on', sentence: 'On ___ da ide u školu.', turkish: 'Okula gitmek istemiyor.', english: 'He doesn’t want to go to school.' },
  { kind: 'negative', verbId: 'verbs_010', person: 'ja', sentence: 'Izvinite, ja ___.', turkish: 'Affedersiniz, bilmiyorum.', english: 'Sorry, I don’t know.' },
  { kind: 'negative', verbId: 'verbs_012', person: 'ja', sentence: 'Ja ___ nemački.', turkish: 'Almanca konuşmuyorum.', english: 'I don’t speak German.' },
  { kind: 'negative', verbId: 'verbs_011', person: 'ja', sentence: 'Izvinite, ja ___ dobro.', turkish: 'Affedersiniz, iyi anlamıyorum.', english: 'Sorry, I don’t understand well.' },
  { kind: 'negative', verbId: 'verbs_024', person: 'ti', sentence: 'Zašto ti ___ da dođeš?', turkish: 'Neden gelemiyorsun?', english: 'Why can’t you come?' },
  { kind: 'negative', verbId: 'verbs_007', person: 'mi', sentence: 'Mi ___ u nedelju.', turkish: 'Pazar günü çalışmıyoruz.', english: 'We don’t work on Sunday.' },
  { kind: 'negative', verbId: BITI_ID, person: 'ja', sentence: 'Jesi li umoran? — Ne, ___.', turkish: 'Yorgun musun? — Hayır, değilim.', english: 'Are you tired? — No, I’m not.' },
  { kind: 'negative', verbId: IMATI_ID, person: 'ja', sentence: 'Imaš li brata? — Ne, ___.', turkish: 'Erkek kardeşin var mı? — Hayır, yok.', english: 'Do you have a brother? — No, I don’t.' },
  { kind: 'negative', verbId: 'verbs_012', person: 'ja', sentence: 'Govoriš li engleski? — Ne, ___.', turkish: 'İngilizce konuşur musun? — Hayır, konuşmam.', english: 'Do you speak English? — No, I don’t.' },

  { kind: 'li', verbId: BITI_ID, person: 'ti', sentence: '___ ti umoran?', turkish: 'Yorgun musun?', english: 'Are you tired?' },
  { kind: 'li', verbId: BITI_ID, person: 'on', sentence: '___ Marko kod kuće?', turkish: 'Marko evde mi?', english: 'Is Marko at home?' },
  { kind: 'li', verbId: BITI_ID, person: 'vi', sentence: '___ vi Ana?', turkish: 'Siz Ana mısınız?', english: 'Are you Ana?' },
  { kind: 'li', verbId: 'verbs_012', person: 'vi', sentence: '___ vi srpski?', turkish: 'Sırpça konuşuyor musunuz?', english: 'Do you speak Serbian?' },
  { kind: 'li', verbId: IMATI_ID, person: 'ti', sentence: '___ ti brata?', turkish: 'Erkek kardeşin var mı?', english: 'Do you have a brother?' },
  { kind: 'li', verbId: HTETI_ID, person: 'vi', sentence: '___ vi kafu?', turkish: 'Kahve ister misiniz?', english: 'Would you like coffee?' },
  { kind: 'li', verbId: 'verbs_024', person: 'ti', sentence: '___ ti da dođeš sutra?', turkish: 'Yarın gelebilir misin?', english: 'Can you come tomorrow?' },
  { kind: 'li', verbId: 'verbs_020', person: 'ti', sentence: '___ ti sa bratom?', turkish: 'Kardeşinle oynuyor musun?', english: 'Do you play with your brother?' },

  { kind: 'da_li', verbId: 'actions_008', person: 'ti', sentence: '___ ujutru?', turkish: 'Sabahları duş alır mısın?', english: 'Do you shower in the morning?' },
  { kind: 'da_li', verbId: 'actions_045', person: 'ti', sentence: '___ bolje?', turkish: 'Daha iyi hissediyor musun?', english: 'Do you feel better?' },
  { kind: 'da_li', verbId: 'verbs_020', person: 'oni', sentence: '___ deca napolju?', turkish: 'Çocuklar dışarıda oynuyor mu?', english: 'Are the children playing outside?' },
  { kind: 'da_li', verbId: 'actions_039', person: 'ti', sentence: '___ mene?', turkish: 'Beni hatırlıyor musun?', english: 'Do you remember me?' },

  { kind: 'wh', verbId: BITI_ID, person: 'ti', sentence: 'Gde ___?', turkish: 'Neredesin?', english: 'Where are you?' },
  { kind: 'wh', verbId: BITI_ID, person: 'ti', sentence: 'Zašto ___ tužan?', turkish: 'Neden üzgünsün?', english: 'Why are you sad?' },
  { kind: 'wh', verbId: 'verbs_007', person: 'ti', sentence: 'Šta ___ sada?', turkish: 'Şimdi ne yapıyorsun?', english: 'What are you doing now?' },
  { kind: 'wh', verbId: 'verbs_003', person: 'ti', sentence: 'Kada ___ na posao?', turkish: 'İşe ne zaman gidiyorsun?', english: 'When do you go to work?' },
  { kind: 'wh', verbId: 'verbs_008', person: 'ti', sentence: 'Gde ___ sada?', turkish: 'Şimdi nerede yaşıyorsun?', english: 'Where do you live now?' },
  { kind: 'wh', verbId: 'verbs_013', person: 'ti', sentence: 'Zašto ___ srpski?', turkish: 'Neden Sırpça öğreniyorsun?', english: 'Why are you learning Serbian?' },
  { kind: 'wh', verbId: 'actions_028', person: 'ti', sentence: 'Kada ___ ujutru?', turkish: 'Sabah ne zaman uyanıyorsun?', english: 'When do you wake up in the morning?' },
  { kind: 'wh', verbId: 'verbs_020', person: 'oni', sentence: 'Gde ___ deca?', turkish: 'Çocuklar nerede oynuyor?', english: 'Where are the children playing?' },
];
