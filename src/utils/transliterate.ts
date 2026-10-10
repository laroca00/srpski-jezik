/**
 * Sırpça Gaj Latin alfabesi (abeceda) ile Kiril azbukası arasında çeviri.
 *
 * Sırpça dijgrafik bir dildir: iki alfabe de resmîdir ve aralarında **birebir,
 * kayıpsız** bir eşleşme vardır. Bu yüzden Kiril karşılıkları içerik olarak elle
 * yazılmaz — kelime verisinde tek bir Kiril alanı tutmuyoruz, gerektiğinde
 * buradan türetiyoruz. Yeni kelime eklemek Kiril tarafında iş çıkarmaz.
 */

export interface ScriptPair {
  /** Büyük harf Latin biçimi — digraf'larda title case ("Dž"). */
  latin: string;
  /** Büyük harf Kiril karşılığı ("Џ"). */
  cyrillic: string;
}

/**
 * Abeceda sırası (Latin alfabetik sırası). Ekranda harfleri bu sırayla
 * göstermek için de kullanılır; çeviri sırası ayrıca hesaplanır (bkz. buildRules).
 */
export const SCRIPT_PAIRS: readonly ScriptPair[] = [
  { latin: 'A', cyrillic: 'А' },
  { latin: 'B', cyrillic: 'Б' },
  { latin: 'C', cyrillic: 'Ц' },
  { latin: 'Č', cyrillic: 'Ч' },
  { latin: 'Ć', cyrillic: 'Ћ' },
  { latin: 'D', cyrillic: 'Д' },
  { latin: 'Dž', cyrillic: 'Џ' },
  { latin: 'Đ', cyrillic: 'Ђ' },
  { latin: 'E', cyrillic: 'Е' },
  { latin: 'F', cyrillic: 'Ф' },
  { latin: 'G', cyrillic: 'Г' },
  { latin: 'H', cyrillic: 'Х' },
  { latin: 'I', cyrillic: 'И' },
  { latin: 'J', cyrillic: 'Ј' },
  { latin: 'K', cyrillic: 'К' },
  { latin: 'L', cyrillic: 'Л' },
  { latin: 'Lj', cyrillic: 'Љ' },
  { latin: 'M', cyrillic: 'М' },
  { latin: 'N', cyrillic: 'Н' },
  { latin: 'Nj', cyrillic: 'Њ' },
  { latin: 'O', cyrillic: 'О' },
  { latin: 'P', cyrillic: 'П' },
  { latin: 'R', cyrillic: 'Р' },
  { latin: 'S', cyrillic: 'С' },
  { latin: 'Š', cyrillic: 'Ш' },
  { latin: 'T', cyrillic: 'Т' },
  { latin: 'U', cyrillic: 'У' },
  { latin: 'V', cyrillic: 'В' },
  { latin: 'Z', cyrillic: 'З' },
  { latin: 'Ž', cyrillic: 'Ж' },
];

/** Azbuka (Kiril alfabetik) sırası — Latin sırasından farklıdır. */
export const CYRILLIC_ALPHABET_ORDER = [
  'А', 'Б', 'В', 'Г', 'Д', 'Ђ', 'Е', 'Ж', 'З', 'И',
  'Ј', 'К', 'Л', 'Љ', 'М', 'Н', 'Њ', 'О', 'П', 'Р',
  'С', 'Т', 'Ћ', 'У', 'Ф', 'Х', 'Ц', 'Ч', 'Џ', 'Ш',
] as const;

/**
 * Digraf olmayan "dž/lj/nj" dizileri. Sırpçada bu üç ikili genellikle tek bir
 * sestir ama morfem sınırında ayrı okunur — "nadživeti" над-живети (наджи... DEĞİL),
 * "injekcija" ин-јекција (ињ... DEĞİL). Kural tabanlı çözülemez, kelime kelime
 * bilinmesi gerekir; bu yüzden istisnalar burada tutulur.
 *
 * Uygulamanın 130 kelimelik A1 listesinde böyle bir kelime YOK (hepsinde digraf
 * okunuşu doğru) — liste ileride büyürse buraya eklenmeli.
 */
const DIGRAPH_EXCEPTIONS: Readonly<Record<string, string>> = {
  nadživeti: 'надживети',
  injekcija: 'инјекција',
  konjugacija: 'конјугација',
  tanjug: 'танјуг',
};

interface Rule {
  from: string;
  to: string;
}

/**
 * Çeviri kuralları, kaynak uzunluğuna göre AZALAN sırada. Sıra kritik: "Nj"
 * kuralı "N"den önce denenmezse "nj" önce "н"+"ј" olur ve "нј" çıkar — doğrusu "њ".
 */
function buildRules(direction: 'toCyrillic' | 'toLatin'): Rule[] {
  const rules: Rule[] = [];

  for (const pair of SCRIPT_PAIRS) {
    const variants: [string, string][] = [
      [pair.latin, pair.cyrillic],
      [pair.latin.toLowerCase(), pair.cyrillic.toLowerCase()],
    ];
    // "DŽ" gibi tamamı büyük digraf yazımı — Kiril tarafında tek harf olduğu için
    // ayrıca eşlenmeli, yoksa "DŽEM" -> "DЖЕМ" gibi yarım çeviri çıkar.
    if (pair.latin.length > 1) {
      variants.push([pair.latin.toUpperCase(), pair.cyrillic]);
    }

    for (const [latin, cyrillic] of variants) {
      rules.push(direction === 'toCyrillic' ? { from: latin, to: cyrillic } : { from: cyrillic, to: latin });
    }
  }

  return rules.sort((a, b) => b.from.length - a.from.length);
}

const TO_CYRILLIC_RULES = buildRules('toCyrillic');
const TO_LATIN_RULES = buildRules('toLatin');

function applyRules(text: string, rules: Rule[]): string {
  let out = '';
  let i = 0;

  outer: while (i < text.length) {
    for (const rule of rules) {
      if (text.startsWith(rule.from, i)) {
        out += rule.to;
        i += rule.from.length;
        continue outer;
      }
    }
    // Eşleşmeyen karakter (boşluk, noktalama, rakam) olduğu gibi korunur.
    out += text[i];
    i += 1;
  }

  return out;
}

/** Latin yazımı Kiril'e çevirir. Alfabe dışı karakterler (boşluk, "?", rakam) korunur. */
export function toCyrillic(latin: string): string {
  const exception = DIGRAPH_EXCEPTIONS[latin.toLowerCase()];
  if (exception) {
    // İstisnalar küçük harfle tutulur; kaynak büyük harfle başlıyorsa biçim korunur.
    return latin[0] === latin[0]?.toUpperCase() ? capitalize(exception) : exception;
  }
  return applyRules(latin, TO_CYRILLIC_RULES);
}

/**
 * Kiril yazımı Latin'e çevirir.
 *
 * Tek kayıp nokta: "Џ" gibi büyük Kiril digraf harfi Latin'de "Dž" mi "DŽ" mi
 * olmalı bilinemez (Kiril'de bu ayrım yoktur). Title case üretilir — normal
 * cümle içinde doğru olan biçim budur.
 */
export function toLatin(cyrillic: string): string {
  return applyRules(cyrillic, TO_LATIN_RULES);
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
