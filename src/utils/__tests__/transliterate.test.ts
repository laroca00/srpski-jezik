import {
  CYRILLIC_ALPHABET_ORDER,
  SCRIPT_PAIRS,
  toCyrillic,
  toLatin,
} from '@utils/transliterate';
import { INITIAL_VOCABULARY } from '@data/initialData';

describe('Sırpça Latin ↔ Kiril çevirisi', () => {
  describe('alfabe tablosu', () => {
    it('30 harf içerir', () => {
      expect(SCRIPT_PAIRS).toHaveLength(30);
    });

    it('azbuka sırası çift tablosuyla birebir aynı harf kümesini kapsar', () => {
      const fromPairs = SCRIPT_PAIRS.map((pair) => pair.cyrillic).sort();
      const fromOrder = [...CYRILLIC_ALPHABET_ORDER].sort();
      expect(fromPairs).toEqual(fromOrder);
    });

    it('hiçbir harf tekrar etmez', () => {
      expect(new Set(SCRIPT_PAIRS.map((p) => p.latin)).size).toBe(30);
      expect(new Set(SCRIPT_PAIRS.map((p) => p.cyrillic)).size).toBe(30);
    });
  });

  describe('digraflar', () => {
    // Bu üç ikili Sırpçada TEK harftir ve Kiril'de tek karaktere düşer.
    // Çeviri kuralları uzunluğa göre azalan sırada uygulanmazsa "nj" önce
    // "н"+"ј" olur ve "нј" çıkar — bu testler o regresyonu yakalar.
    it.each([
      ['Knjiga', 'Књига'],
      ['Nedelja', 'Недеља'],
      ['Viljuška', 'Виљушка'],
      ['Jagnje', 'Јагње'],
      ['Doviđenja', 'Довиђења'],
      ['Džem', 'Џем'],
      ['Ljubav', 'Љубав'],
    ])('%s → %s', (latin, cyrillic) => {
      expect(toCyrillic(latin)).toBe(cyrillic);
    });

    it('tamamı büyük yazımda da tek karaktere düşer', () => {
      expect(toCyrillic('DŽEM')).toBe('ЏЕМ');
      expect(toCyrillic('NJIVA')).toBe('ЊИВА');
    });
  });

  describe('alfabe dışı karakterler', () => {
    it('noktalama ve boşluk korunur', () => {
      expect(toCyrillic('Kako si?')).toBe('Како си?');
      expect(toCyrillic('Dobro jutro!')).toBe('Добро јутро!');
    });

    it('rakamlar korunur', () => {
      expect(toCyrillic('soba 12')).toBe('соба 12');
    });
  });

  describe('digraf istisnaları', () => {
    // dž/lj/nj her zaman digraf değildir: morfem sınırında ayrı okunur.
    // Kural tabanlı çözülemez, kelime kelime bilinmesi gerekir.
    it('nadživeti digraf olarak çevrilmez', () => {
      expect(toCyrillic('nadživeti')).toBe('надживети');
      expect(toCyrillic('nadživeti')).not.toContain('џ');
    });

    it('injekcija digraf olarak çevrilmez', () => {
      expect(toCyrillic('injekcija')).toBe('инјекција');
      expect(toCyrillic('injekcija')).not.toContain('њ');
    });

    it('büyük harfle başlayan istisnada biçim korunur', () => {
      expect(toCyrillic('Nadživeti')).toBe('Надживети');
    });
  });

  describe('gidiş-dönüş kayıpsızlığı', () => {
    // Çevirinin tek doğruluk güvencesi bu: 130 kelimenin ve örnek cümlelerinin
    // tamamı Latin → Kiril → Latin turunda kendine eşit dönmeli.
    const texts = INITIAL_VOCABULARY.flatMap((word) => [word.serbian, word.exampleSerbianFull]);

    it('sözlüğün tamamı için kayıpsız', () => {
      const broken = texts.filter((text) => toLatin(toCyrillic(text)) !== text);
      expect(broken).toEqual([]);
    });

    it('en az 250 metin kontrol edildi', () => {
      // İçerik küçülürse testin sessizce anlamsızlaşmasını engeller.
      expect(texts.length).toBeGreaterThanOrEqual(250);
    });
  });

  describe('toLatin', () => {
    it('Kiril yazımı Latin\'e çevirir', () => {
      expect(toLatin('Здраво')).toBe('Zdravo');
      expect(toLatin('Књига')).toBe('Knjiga');
    });

    it('büyük Kiril digraf harfi title case üretir', () => {
      // Kiril'de DŽ/Dž ayrımı yoktur; cümle içinde doğru olan biçim seçilir.
      expect(toLatin('Џем')).toBe('Džem');
    });
  });
});
