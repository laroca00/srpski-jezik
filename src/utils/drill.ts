/**
 * Başvuru ekranlarının (konuşma kılavuzu, deyimler, tanıdık kelimeler) hızlı testi: Sırpça
 * ifade gösterilir/çalınır, dört şıktan anlamı seçilir. Kaynaktan bağımsız: her kaynak
 * {id, serbian, answer} listesi verir. Çeldiriciler aynı kaynaktan, cevapla aynı metin
 * olmayanlar arasından; aynı cevap iki şıkta görünmez.
 */
export interface DrillItem {
  id: string;
  serbian: string;
  answer: string;
}

export interface DrillQuestion {
  item: DrillItem;
  options: string[];
}

export const DRILL_LENGTH = 8;
const OPTION_COUNT = 4;

type Random = () => number;

function shuffled<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildDrill(items: readonly DrillItem[], random: Random = Math.random, length = DRILL_LENGTH): DrillQuestion[] {
  const chosen = shuffled(items, random).slice(0, Math.min(length, items.length));
  return chosen.map((item) => {
    const distractors: string[] = [];
    for (const other of shuffled(items, random)) {
      if (distractors.length >= OPTION_COUNT - 1) break;
      if (other.answer === item.answer || distractors.includes(other.answer)) continue;
      distractors.push(other.answer);
    }
    return { item, options: shuffled([item.answer, ...distractors], random) };
  });
}
