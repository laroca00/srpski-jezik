/**
 * "Duyduğun kelimenin anlamını seç" sorusunda kelime anlamıyla aynı okunuyorsa
 * (taksi → Taksi, tenis → Tenis, muzika → Müzik) soru anlamı değil sesi eşleştirir:
 * cevap duyulanı tekrar eden şıktır. D2 (26 Kasım): böyle kelimelerle bu soru
 * kurulmaz, kelime başka bir soru tipine düşer.
 *
 * Karşılaştırma kaba ama bilerek öyle: iki yazımı aynı harf kümesine indirger
 * (č/ç → c, š/ş → s, ğ → g, ı → i, j/y → y...), sonra eşitlik, kısa önek ya da
 * tek harf farkı arar. Hermes yüzünden `String.normalize` kullanılmaz.
 */
const FOLD: Record<string, string> = {
  č: 'c', ć: 'c', ç: 'c', š: 's', ş: 's', ž: 'z', đ: 'd', ğ: 'g', ı: 'i', ö: 'o', ü: 'u', â: 'a', î: 'i', û: 'u',
  j: 'y', w: 'v', x: 'ks', q: 'k',
};

export function foldForSound(text: string): string {
  let out = '';
  for (const char of text.toLowerCase()) {
    const mapped = FOLD[char] ?? char;
    if (/[a-z]/.test(mapped)) out += mapped;
  }
  return out;
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** Anlamın her seçeneği ayrı denenir: "Taksi; araba" gibi çok anlamlılar ve parantez içi açıklama atılır. */
function meaningVariants(meaning: string): string[] {
  return meaning
    .replace(/\([^)]*\)/g, ' ')
    .split(/[;,/]/)
    .map((part) => foldForSound(part))
    .filter((part) => part.length > 0);
}

export function soundsLikeMeaning(serbian: string, meaning: string): boolean {
  const heard = foldForSound(serbian);
  if (heard.length < 3) return false;
  return meaningVariants(meaning).some((variant) => {
    if (variant === heard) return true;
    const [short, long] = variant.length <= heard.length ? [variant, heard] : [heard, variant];
    if (short.length >= 4 && long.startsWith(short) && long.length - short.length <= 2) return true;
    return short.length >= 5 && editDistanceAtMostOne(variant, heard);
  });
}
