/**
 * Sayı dinleme oyunu: ses bir sayı söyler, öğrenci rakamla yazar. Sayılar Türk öğrenci
 * için en zor dinleme konularından: "dvanaest" (12) ile "dvadeset" (20), "šesnaest" ile
 * "šezdeset" kulakta karışır. Tur zorluğu artar: önce 1-20, sonra onluklar, sonra
 * bileşik sayılar (21-99). Sayı kelimesi eril biçimde okunur (yalın sayma: jedan, dva).
 */
export const NUMBER_ROUNDS = 10;

const BANDS: readonly { from: number; to: number; rounds: number }[] = [
  { from: 1, to: 20, rounds: 4 },
  { from: 10, to: 100, rounds: 2 }, // onluklar (aşağıda 10'un katlarına süzülür)
  { from: 21, to: 99, rounds: 4 },
];

type Random = () => number;

function pickFrom(candidates: number[], used: Set<number>, random: Random): number {
  const fresh = candidates.filter((n) => !used.has(n));
  const pool = fresh.length > 0 ? fresh : candidates;
  return pool[Math.floor(random() * pool.length)];
}

export function drawNumbers(random: Random = Math.random): number[] {
  const used = new Set<number>();
  const result: number[] = [];
  BANDS.forEach((band, index) => {
    const range = Array.from({ length: band.to - band.from + 1 }, (_, i) => band.from + i);
    const candidates = index === 1 ? range.filter((n) => n % 10 === 0) : index === 2 ? range.filter((n) => n % 10 !== 0) : range;
    for (let i = 0; i < band.rounds; i++) {
      const n = pickFrom(candidates, used, random);
      used.add(n);
      result.push(n);
    }
  });
  return result;
}

/** Yalnızca rakamlar sayılır: boşluk ve nokta ("1.") kullanıcıyı cezalandırmasın. */
export function isNumberAnswerCorrect(input: string, expected: number): boolean {
  const digits = input.replace(/[^0-9]/g, '');
  return digits.length > 0 && Number(digits) === expected;
}
