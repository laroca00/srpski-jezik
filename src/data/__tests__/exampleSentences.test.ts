import { INITIAL_VOCABULARY } from "@data/initialData";
import { CONJUGATIONS } from "@data/conjugationData";

/**
 * Örnek cümle denetimi (backlog 5. madde). Her kelimenin Sırpça cümlesi ve
 * iki çevirisi olmalı, cümle başka bir kelimeyle paylaşılmamalı (aynı cümle
 * iki kartta çıkınca biri öbürünün cevabını verir) ve gelecek zaman
 * kullanılmamalı: futur 29. ünitede öğretiliyor, örnek cümleler ise kelimenin
 * ilk geçtiği dersten itibaren (çoğu 29. üniteden önce) gösteriliyor.
 */
const tokens = (sentence: string) =>
  sentence
    .toLowerCase()
    .split(/[\s,.!?;:"“”„]+/)
    .filter(Boolean);

const FUTURE_CLITICS = new Set(["ću", "ćeš", "će", "ćemo", "ćete"]);
const FUSED_ENDINGS = ["ću", "ćeš", "ćemo", "ćete"];

/** "-ti" ile biten mastarlar (videti, raditi); kaynaşık gelecek zaman bunlardan kurulur: videćemo, radiću. */
const INFINITIVES = new Set(
  CONJUGATIONS.map((verb) =>
    verb.infinitive.toLowerCase().replace(/ se$/, ""),
  ).filter((infinitive) => infinitive.endsWith("ti")),
);

function usesFuture(sentence: string): boolean {
  return tokens(sentence).some(
    (token) =>
      FUTURE_CLITICS.has(token) ||
      FUSED_ENDINGS.some(
        (ending) =>
          token.endsWith(ending) &&
          INFINITIVES.has(`${token.slice(0, -ending.length)}ti`),
      ),
  );
}

describe("örnek cümleler", () => {
  it("her kelimenin Sırpça örnek cümlesi, Türkçe ve İngilizce çevirisi var", () => {
    const missing = INITIAL_VOCABULARY.filter(
      (word) =>
        !word.exampleSerbianFull.trim() ||
        !word.exampleTurkishFull.trim() ||
        !word.exampleEnglishFull.trim(),
    );
    expect(missing.map((word) => word.id)).toEqual([]);
  });

  it("iki kelime aynı Sırpça örnek cümleyi paylaşmaz", () => {
    const seen = new Map<string, string>();
    const shared: string[] = [];
    for (const word of INITIAL_VOCABULARY) {
      const key = word.exampleSerbianFull.trim().toLowerCase();
      const previous = seen.get(key);
      if (previous)
        shared.push(`${previous} + ${word.id}: ${word.exampleSerbianFull}`);
      else seen.set(key, word.id);
    }
    expect(shared).toEqual([]);
  });

  it("örnek cümleler yalnızca Latin yazımda", () => {
    const cyrillic = /[Ѐ-ӿ]/;
    expect(
      INITIAL_VOCABULARY.filter((word) =>
        cyrillic.test(word.exampleSerbianFull),
      ).map((word) => word.id),
    ).toEqual([]);
  });

  it("henüz öğretilmeyen gelecek zaman kullanılmaz (ću/ćeš… ve videćemo gibi kaynaşık biçim)", () => {
    const future = INITIAL_VOCABULARY.filter((word) =>
      usesFuture(word.exampleSerbianFull),
    );
    expect(
      future.map((word) => `${word.id}: ${word.exampleSerbianFull}`),
    ).toEqual([]);
  });

  it('denetim gelecek zamanı gerçekten yakalar, "hoću" ve "kuću" gibi kelimeleri yakalamaz', () => {
    expect(usesFuture("Videćemo se sutra.")).toBe(true);
    expect(usesFuture("Radiću sutra.")).toBe(true);
    expect(usesFuture("Sutra ću doći.")).toBe(true);
    expect(usesFuture("Hoću kafu, molim.")).toBe(false);
    expect(usesFuture("Imamo veliku kuću.")).toBe(false);
    expect(usesFuture("Noću vidimo zvezde.")).toBe(false);
  });
});

/**
 * Kalite denetimi (26 Kasım, Ö0): kelimenin örnek cümlesi kelimenin kendisini (ya da
 * gövdesini) içermeli; yoksa kartın örneği o kelimeyi öğretmez ("Posle" kartında
 * "Uveče idem kući." duruyordu). Gövde = kelimenin ilk 3-5 harfi. Gövdesi cümlede
 * görünmeyen meşru kelimeler elle listelendi: gövde değiştiren fiiller (ići → idem,
 * pisati → pišem), kayan a / ses değişimi (pas → psa, oko → oči, uzak → uska) ve
 * soru kelimesi "Ko?". Yeni kelime bu listeye ancak gerekçeyle girer.
 */
const STEM_NOT_IN_EXAMPLE = new Set([
  // fiiller: gövde mastardan farklı
  "verbs_003", "verbs_004", "verbs_005", "verbs_008", "verbs_009", "verbs_015", "verbs_016", "verbs_019", "verbs_021",
  "verbs_023", "verbs_024", "verbs_026", "verbs_028", "verbs_029", "verbs_030", "verbs_034", "verbs_037", "verbs_038",
  "verbs_041", // ležati → ležim (26 Kasım, D1)
  "actions_001", "actions_009", "actions_011", "actions_016", "actions_018", "actions_021", "actions_024", "actions_031",
  "actions_033", "actions_034", "actions_037", "actions_042", "actions_044", "moreverbs_015", "moreverbs_026",
  "moreverbs_034", "moreverbs_047", "errands_039", "feelings_037",
  "directions_028", "directions_031", // sići → siđem, odvesti → odvedem
  "routine_023", "routine_024", "routine_029", // leći → legnem, zaspati → zaspim, trajati → traje
  "moreverbs_052", // pozvati → pozovem (D1)
  "education_029", "education_031", "education_032", // polagati → polažem, pasti → padnem, upisati → upišem (28 Kasım)
  "media_033", "media_037", "media_039", // emitovati → emituje, čuti → čujem, lagati → lažeš (28 Kasım)
  "relationships_036", "relationships_038", // sresti → sretnem, ćutati → ćutiš (28 Kasım)
  "environment_030", "environment_035", // disati → dišem, štedeti → štedimo (28 Kasım)
  "aspect_001", "aspect_011", "aspect_014", // napisati → napišem, pojesti → pojedem, oprati → operem (29 Kasım)
  "aspect_021", "aspect_024", "aspect_046", // davati → daje, slati → šalje, sesti → sednem
  "motion_006", "motion_013", // stizati → stiže, poći → pođeš
  "motion_028", "motion_035", "motion_037", // dovesti → dovedem, sleteti → sleti, otrčati → otrči
  "abstract_035", "abstract_039", // dokazati → dokažeš, uticati → utiče (29 Kasım)
  "cooking_023", // peći → peče (29 Kasım)
  "shopping2_028", // upakovati → upakujete (29 Kasım)
  "travel2_030", "travel2_031", "travel2_034", // otkazati → otkažem, spakovati → spakujem, kampovati → kampujemo (30 Kasım)
  "body2_030", "body2_032", // mahati → mašu, treptati → trepće (2 Aralık)
  "feelings2_043", // poštovati → poštujem (3 Aralık)
  "chores_019", "chores_026", // mesti → mete, isprati → isperem (3 Aralık)
  "city2_024", "city2_029", // srušiti → sruše, trubiti → trube (3 Aralık)
  "city2_021", // toranj → tornja (kayan a)
  "nature2_025", // teći → teče (3 Aralık)
  "hobbies_029", "hobbies_031", "hobbies_033", // plesti → plete, šiti → šije, jahati → jaše (3 Aralık)
  // isim ve sıfatlar: kayan a, ses değişimi, düzensiz çoğul
  "adjectives_023", "body_004", "animals_001", "qualities_006", "qualities_037", "journeys_026", "furniture_042",
  "household_024",
  // "Ko?" (soru işareti kelimenin parçası)
  "basics_001",
]);

function stemInExample(serbian: string, example: string): boolean {
  const sentence = example.toLowerCase();
  return serbian
    .toLowerCase()
    .split(/[\s,/]+/)
    .filter(Boolean)
    .some((part) => sentence.includes(part.slice(0, Math.max(3, Math.min(part.length - 2, 5)))));
}

describe("örnek cümle kelimeyi içerir", () => {
  it("her kelimenin örneği kelimenin gövdesini içerir (elle listelenen istisnalar dışında)", () => {
    const missing = INITIAL_VOCABULARY.filter(
      (word) => !STEM_NOT_IN_EXAMPLE.has(word.id) && !stemInExample(word.serbian, word.exampleSerbianFull),
    ).map((word) => `${word.id} ${word.serbian} :: ${word.exampleSerbianFull}`);
    expect(missing).toEqual([]);
  });

  it("istisna listesi güncel: listedeki kelimenin örneği gerçekten gövdeyi içermiyor", () => {
    const stale = INITIAL_VOCABULARY.filter(
      (word) => STEM_NOT_IN_EXAMPLE.has(word.id) && stemInExample(word.serbian, word.exampleSerbianFull),
    ).map((word) => word.id);
    expect(stale).toEqual([]);
  });

  it("gövde denetimi elle örneklerde doğru karar verir", () => {
    expect(stemInExample("Posle", "Posle večere gledamo film.")).toBe(true);
    expect(stemInExample("Posle", "Uveče idem kući.")).toBe(false);
    expect(stemInExample("Knjiga", "Čitam knjigu.")).toBe(true);
    expect(stemInExample("Pas", "Imam psa.")).toBe(false);
  });
});
