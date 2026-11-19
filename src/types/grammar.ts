/** Şimdiki zaman çekiminin altı kişisi. Anahtar olarak zamirin kendisi kullanılır. */
export type Person = 'ja' | 'ti' | 'on' | 'mi' | 'vi' | 'oni';

/**
 * Fiilin şimdiki zaman sınıfı — 1. tekil kişinin aldığı eke göre adlandırılır.
 * A1 için üç sınıf + düzensizler yeterli; Sırpça dilbilgisi kitaplarındaki
 * daha ince sınıflandırma (7 Belić sınıfı) bu seviyede öğrenciye yük.
 */
export type VerbClass = 'a' | 'i' | 'e' | 'irregular';

/**
 * Çekimin mastardan ne kadar tahmin edilebilir olduğu. Ekranda fiilleri bu
 * eksende gruplamak, "hangilerini ezberlemem gerek" sorusunu doğrudan yanıtlar.
 */
export type VerbRegularity = 'regular' | 'stem_change' | 'irregular';

export interface VerbConjugation {
  /** vocabularyData.json'daki kelime id'si — çekim verisi kelimeye buradan bağlanır. */
  wordId: string;
  infinitive: string;
  turkish: string;
  english: string;
  verbClass: VerbClass;
  regularity: VerbRegularity;
  /** Altı kişinin çekimli biçimi. Dönüşlü fiillerde "se" dâhil edilir. */
  forms: Record<Person, string>;
  /** Sadece tuzaklı fiillerde dolu — neden düzensiz olduğunu veya nereye dikkat edileceğini anlatır. */
  noteTr?: string;
  noteEn?: string;
}

export interface PersonLabel {
  person: Person;
  /** Sırpça zamir, tablo başlığı olarak ("on/ona/ono"). */
  pronoun: string;
  /** Türkçe karşılığı ("o"). */
  turkish: string;
  english: string;
}

// ---------------------------------------------------------------------------
// İsim cinsiyeti (rod)
// ---------------------------------------------------------------------------

/** Eril (muški), dişil (ženski), nötr (srednji). */
export type Gender = 'm' | 'f' | 'n';

export interface NounGender {
  wordId: string;
  gender: Gender;
  /**
   * Çoğul-only (pluralia tantum): tekil biçimi yoktur — "vrata" (kapı),
   * "naočare" (gözlük). Cinsiyeti vardır ama hep çoğul çekilir.
   */
  pluralOnly?: boolean;
  /** Canlı varlık (brat, otac): eril canlı isimler akuzatifte -a alır (brat → brata). */
  animate?: boolean;
  /** Kuraldan türetilemeyen akuzatif (otac → oca, roditelji → roditelje). */
  accusative?: string;
  /** Kuraldan türetilemeyen lokativ (sto → stolu, dete → detetu). */
  locative?: string;
  /** Kuraldan türetilemeyen genitiv (sto → stola, dete → deteta). */
  genitive?: string;
  /** Kuraldan türetilemeyen instrumental (sto → stolom, so → solju). */
  instrumental?: string;
  /** Kuralın yanıldığı kelimelerde neden yanıldığını anlatan öğretim notu. */
  noteTr?: string;
  noteEn?: string;
  /** Cinsiyet sondan kuralla mı bulundu, istisna listesinden mi geldi. */
  source: 'rule' | 'exception';
}
