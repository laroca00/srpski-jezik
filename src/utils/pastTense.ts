import type { Gender } from '@/types/grammar';

/**
 * Sırpça geçmiş zaman (perfekat) = "biti" yardımcı fiilinin kısa biçimi
 * + radni glagolski pridev (geçmiş zaman ortacı).
 *
 * Ortacın kritik özelliği: ÖZNENİN cinsiyet ve sayısına uyar, kişiye değil.
 * "Ja sam radio" (erkek) / "Ja sam radila" (kadın) — aynı kişi, farklı biçim.
 * İsim cinsiyeti modülü bu yüzden bunun önkoşuluydu.
 *
 * Ortaç mastardan KURALLA türetilir (90 fiilin 81'i), yalnızca 9 düzensiz fiil
 * elle yazılır — şimdiki zamanda tersi geçerliydi (düzensizlerin çokluğu
 * yüzünden hepsi elle yazılmıştı). Ölçüt her seferinde aynı: kural kaç kelimeyi kurtarıyor.
 */

export interface Participle {
  /** eril tekil — "radio" */
  mSg: string;
  /** dişil tekil — "radila" */
  fSg: string;
  /** nötr tekil — "radilo" */
  nSg: string;
  /** eril çoğul — "radili" */
  mPl: string;
  /** dişil çoğul — "radile" */
  fPl: string;
  /** nötr çoğul — "radila" */
  nPl: string;
}

/**
 * Kuralın yanıldığı fiiller. wordId ile anahtarlanır (kelime metniyle değil —
 * bkz. data/nounData.ts'teki "Sto" ikiliği gerekçesi).
 *
 * Sekizi `-ći` ile bitiyor (ići, doći, moći, reći, naći, ući, izaći, otići) ve kural hiç uygulanamıyor; `Jesti` ise daha sinsi:
 * kural "jeso" gibi MAKUL AMA YANLIŞ bir sonuç üretiyor. Sessiz hata olduğu
 * için testle sabitlenmesi şart.
 */
const PARTICIPLE_EXCEPTIONS: Readonly<Record<string, Participle>> = {
  verbs_003: { mSg: 'išao', fSg: 'išla', nSg: 'išlo', mPl: 'išli', fPl: 'išle', nPl: 'išla' }, // Ići
  verbs_004: { mSg: 'jeo', fSg: 'jela', nSg: 'jelo', mPl: 'jeli', fPl: 'jele', nPl: 'jela' }, // Jesti
  verbs_021: { mSg: 'došao', fSg: 'došla', nSg: 'došlo', mPl: 'došli', fPl: 'došle', nPl: 'došla' }, // Doći
  verbs_024: { mSg: 'mogao', fSg: 'mogla', nSg: 'moglo', mPl: 'mogli', fPl: 'mogle', nPl: 'mogla' }, // Moći
  verbs_028: { mSg: 'rekao', fSg: 'rekla', nSg: 'reklo', mPl: 'rekli', fPl: 'rekle', nPl: 'rekla' }, // Reći
  actions_016: { mSg: 'našao', fSg: 'našla', nSg: 'našlo', mPl: 'našli', fPl: 'našle', nPl: 'našla' }, // Naći
  actions_031: { mSg: 'ušao', fSg: 'ušla', nSg: 'ušlo', mPl: 'ušli', fPl: 'ušle', nPl: 'ušla' }, // Ući
  actions_032: { mSg: 'izašao', fSg: 'izašla', nSg: 'izašlo', mPl: 'izašli', fPl: 'izašle', nPl: 'izašla' }, // Izaći
  actions_033: { mSg: 'otišao', fSg: 'otišla', nSg: 'otišlo', mPl: 'otišli', fPl: 'otišle', nPl: 'otišla' }, // Otići
  // 26 Kasım (directions): -ći fiilleri (preći, proći, sići, stići) ve -sti fiilleri (presesti → preseo, odvesti → odveo).
  directions_023: { mSg: 'preseo', fSg: 'presela', nSg: 'preselo', mPl: 'preseli', fPl: 'presele', nPl: 'presela' }, // Presesti
  directions_024: { mSg: 'prešao', fSg: 'prešla', nSg: 'prešlo', mPl: 'prešli', fPl: 'prešle', nPl: 'prešla' }, // Preći
  directions_025: { mSg: 'prošao', fSg: 'prošla', nSg: 'prošlo', mPl: 'prošli', fPl: 'prošle', nPl: 'prošla' }, // Proći
  directions_028: { mSg: 'sišao', fSg: 'sišla', nSg: 'sišlo', mPl: 'sišli', fPl: 'sišle', nPl: 'sišla' }, // Sići
  directions_029: { mSg: 'stigao', fSg: 'stigla', nSg: 'stiglo', mPl: 'stigli', fPl: 'stigle', nPl: 'stigla' }, // Stići
  directions_031: { mSg: 'odveo', fSg: 'odvela', nSg: 'odvelo', mPl: 'odveli', fPl: 'odvele', nPl: 'odvela' }, // Odvesti
  // 26 Kasım (routine): leći → legao (gövde -g-, reći → rekao gibi; *leo değil).
  routine_023: { mSg: 'legao', fSg: 'legla', nSg: 'leglo', mPl: 'legli', fPl: 'legle', nPl: 'legla' }, // Leći
  // 28 Kasım (education): pasti → pao (gövde pad-, d ortaçta düşer; kural *paso verirdi).
  education_031: { mSg: 'pao', fSg: 'pala', nSg: 'palo', mPl: 'pali', fPl: 'pale', nPl: 'pala' }, // Pasti
  // 28 Kasım (relationships): razvesti se → razveo se (odvesti gibi, d düşer), sresti → sreo (t düşer; kural *sresao verirdi).
  // İstisna biçimi kuralın ' se' ekini almaz: dönüşlü fiilde se elle yazılır.
  relationships_033: { mSg: 'razveo se', fSg: 'razvela se', nSg: 'razvelo se', mPl: 'razveli se', fPl: 'razvele se', nPl: 'razvela se' }, // Razvesti se
  relationships_036: { mSg: 'sreo', fSg: 'srela', nSg: 'srelo', mPl: 'sreli', fPl: 'srele', nPl: 'srela' }, // Sresti
  // 29 Kasım (aspect): prevesti → preveo (odvesti gibi), pojesti → pojeo (jesti gibi), pomoći → pomogao (moći gibi),
  // sesti → seo (kural *seso verirdi), obući se → obukao se (gövde -k-, reći → rekao gibi).
  aspect_005: { mSg: 'preveo', fSg: 'prevela', nSg: 'prevelo', mPl: 'preveli', fPl: 'prevele', nPl: 'prevela' }, // Prevesti
  aspect_011: { mSg: 'pojeo', fSg: 'pojela', nSg: 'pojelo', mPl: 'pojeli', fPl: 'pojele', nPl: 'pojela' }, // Pojesti
  aspect_041: { mSg: 'pomogao', fSg: 'pomogla', nSg: 'pomoglo', mPl: 'pomogli', fPl: 'pomogle', nPl: 'pomogla' }, // Pomoći
  aspect_046: { mSg: 'seo', fSg: 'sela', nSg: 'selo', mPl: 'seli', fPl: 'sele', nPl: 'sela' }, // Sesti
  aspect_048: { mSg: 'obukao se', fSg: 'obukla se', nSg: 'obuklo se', mPl: 'obukli se', fPl: 'obukle se', nPl: 'obukla se' }, // Obući se
  // 29 Kasım (motion): -ći fiilleri ići → išao gibi (prići → prišao, obići, poći, zaobići, naići); dovesti → doveo (odvesti gibi).
  motion_009: { mSg: 'prišao', fSg: 'prišla', nSg: 'prišlo', mPl: 'prišli', fPl: 'prišle', nPl: 'prišla' }, // Prići
  motion_011: { mSg: 'obišao', fSg: 'obišla', nSg: 'obišlo', mPl: 'obišli', fPl: 'obišle', nPl: 'obišla' }, // Obići
  motion_013: { mSg: 'pošao', fSg: 'pošla', nSg: 'pošlo', mPl: 'pošli', fPl: 'pošle', nPl: 'pošla' }, // Poći
  motion_014: { mSg: 'zaobišao', fSg: 'zaobišla', nSg: 'zaobišlo', mPl: 'zaobišli', fPl: 'zaobišle', nPl: 'zaobišla' }, // Zaobići
  motion_015: { mSg: 'naišao', fSg: 'naišla', nSg: 'naišlo', mPl: 'naišli', fPl: 'naišle', nPl: 'naišla' }, // Naići
  motion_028: { mSg: 'doveo', fSg: 'dovela', nSg: 'dovelo', mPl: 'doveli', fPl: 'dovele', nPl: 'dovela' }, // Dovesti  // 29 Kasım (cooking): peći → pekao (gövde -k-, reći → rekao gibi; -ći fiili kuraldan biçim almaz).
  cooking_023: { mSg: 'pekao', fSg: 'pekla', nSg: 'peklo', mPl: 'pekli', fPl: 'pekle', nPl: 'pekla' }, // Peći
  // 3 Aralık (chores): mesti → meo (gövde met-, t düşer; jesti → jeo gibi).
  chores_019: { mSg: 'meo', fSg: 'mela', nSg: 'melo', mPl: 'meli', fPl: 'mele', nPl: 'mela' }, // Mesti
  // 3 Aralık (officialdom): podneti → podneo (doneti gibi), isteći → istekao (-ći fiili kuraldan biçim almaz, peći gibi).
  officialdom_018: { mSg: 'podneo', fSg: 'podnela', nSg: 'podnelo', mPl: 'podneli', fPl: 'podnele', nPl: 'podnela' }, // Podneti
  officialdom_021: { mSg: 'istekao', fSg: 'istekla', nSg: 'isteklo', mPl: 'istekli', fPl: 'istekle', nPl: 'istekla' }, // Isteći
  nature2_025: { mSg: 'tekao', fSg: 'tekla', nSg: 'teklo', mPl: 'tekli', fPl: 'tekle', nPl: 'tekla' }, // Teći (3 Aralık, peći → pekao gibi)
  hobbies_029: { mSg: 'pleo', fSg: 'plela', nSg: 'plelo', mPl: 'pleli', fPl: 'plele', nPl: 'plela' }, // Plesti (3 Aralık, mesti → meo gibi: gövde plet-, t düşer)
  family2_034: { mSg: 'odrastao', fSg: 'odrasla', nSg: 'odraslo', mPl: 'odrasli', fPl: 'odrasle', nPl: 'odrasla' }, // Odrasti (3 Aralık, rasti → rastao / rasla gibi)
  family2_036: { mSg: 'umro', fSg: 'umrla', nSg: 'umrlo', mPl: 'umrli', fPl: 'umrle', nPl: 'umrla' }, // Umreti (3 Aralık: e düşer, *umreo)
};

/**
 * Mastardan ortaç gövdesi: sondaki "-ti" atılır. Eril tekilde gövdeye "o",
 * diğerlerinde "la/lo/li/le/la" eklenir (tarihsel olarak gövde + "l", eril
 * tekilde kelime sonundaki l → o dönüşümü).
 */
function regularParticiple(infinitive: string): Participle | null {
  const isReflexive = / se$/.test(infinitive);
  const base = infinitive.replace(/ se$/, '').toLowerCase();
  if (!base.endsWith('ti')) {
    return null;
  }

  const stem = base.slice(0, -2);
  const suffix = isReflexive ? ' se' : '';
  return {
    mSg: `${stem}o${suffix}`,
    fSg: `${stem}la${suffix}`,
    nSg: `${stem}lo${suffix}`,
    mPl: `${stem}li${suffix}`,
    fPl: `${stem}le${suffix}`,
    nPl: `${stem}la${suffix}`,
  };
}

/** Bir fiilin ortacı. İstisna listesi HER ZAMAN kuraldan önce kontrol edilir. */
export function getParticiple(wordId: string, infinitive: string): Participle | null {
  return PARTICIPLE_EXCEPTIONS[wordId] ?? regularParticiple(infinitive);
}

export function isParticipleIrregular(wordId: string): boolean {
  return wordId in PARTICIPLE_EXCEPTIONS;
}

export const PARTICIPLE_EXCEPTION_IDS = Object.keys(PARTICIPLE_EXCEPTIONS);

// ---------------------------------------------------------------------------

/** Geçmiş zaman tablosunun bir satırı: özne + yardımcı fiil + ortaç. */
export interface PastTenseRow {
  /** Sırpça zamir ("ja", "on/ona/ono"). */
  pronoun: string;
  turkish: string;
  english: string;
  /** "biti" fiilinin klitik biçimi — sam/si/je/smo/ste/su. */
  auxiliary: string;
  /**
   * Ortacın bu satırda alabileceği biçimler. Tekil kişilerde konuşanın
   * cinsiyetine göre iki (ya da 3. tekilde üç) seçenek vardır.
   */
  participles: { gender: Gender; form: string }[];
}

const AUXILIARIES = ['sam', 'si', 'je', 'smo', 'ste', 'su'] as const;

const ROW_SPECS: { pronoun: string; turkish: string; english: string; genders: Gender[]; plural: boolean }[] = [
  { pronoun: 'ja', turkish: 'ben', english: 'I', genders: ['m', 'f'], plural: false },
  { pronoun: 'ti', turkish: 'sen', english: 'you', genders: ['m', 'f'], plural: false },
  { pronoun: 'on/ona/ono', turkish: 'o', english: 'he/she/it', genders: ['m', 'f', 'n'], plural: false },
  { pronoun: 'mi', turkish: 'biz', english: 'we', genders: ['m', 'f'], plural: true },
  { pronoun: 'vi', turkish: 'siz', english: 'you (pl.)', genders: ['m', 'f'], plural: true },
  { pronoun: 'oni/one/ona', turkish: 'onlar', english: 'they', genders: ['m', 'f', 'n'], plural: true },
];

function pick(participle: Participle, gender: Gender, plural: boolean): string {
  if (plural) {
    return gender === 'm' ? participle.mPl : gender === 'f' ? participle.fPl : participle.nPl;
  }
  return gender === 'm' ? participle.mSg : gender === 'f' ? participle.fSg : participle.nSg;
}

/** Ekranda gösterilecek 6 satırlık geçmiş zaman tablosu. */
/**
 * Yardımcı fiil + ortaç, doğru klitik sırasıyla. Dönüşlü fiilde ortaç "igrao
 * se" diye yapışık tutulur ama cümlede "se" ortacın önüne, yardımcı fiilin
 * ARKASINA geçer: "ja sam se igrao". 3. tekilde "je" ile "se" yan yana
 * gelmez, "je" düşer: "on se igrao" (*on je igrao se, *on je se igrao).
 */
export function pastTensePhrase(auxiliary: string, participleForm: string): string {
  if (!/ se$/.test(participleForm)) return `${auxiliary} ${participleForm}`;
  const bare = participleForm.replace(/ se$/, '');
  return auxiliary === 'je' ? `se ${bare}` : `${auxiliary} se ${bare}`;
}

export function buildPastTenseTable(participle: Participle): PastTenseRow[] {
  return ROW_SPECS.map((spec, index) => ({
    pronoun: spec.pronoun,
    turkish: spec.turkish,
    english: spec.english,
    auxiliary: AUXILIARIES[index],
    participles: spec.genders.map((gender) => ({ gender, form: pick(participle, gender, spec.plural) })),
  }));
}

/** Tek bir tam biçim: "ona je radila". */
export function buildPastForm(
  participle: Participle,
  personIndex: number,
  gender: Gender,
  plural: boolean,
): string {
  return `${AUXILIARIES[personIndex]} ${pick(participle, gender, plural)}`;
}
