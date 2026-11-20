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
