/** Kullanıcının kelimeleri hangi alfabede görmek istediği. */
export type ScriptPreference = 'latin' | 'cyrillic' | 'both';

export interface AlphabetLetter {
  /** Latin biçimi, title case ("A", "Dž"). Harfin kimliği olarak da kullanılır. */
  latin: string;
  /** Kiril karşılığı ("А", "Џ") — transliterate.ts'teki çift tablosundan gelir. */
  cyrillic: string;
  /** Türkçe konuşan için okunuş ipucu ("ş", "ny", "ts"). */
  soundTr: string;
  /** İngilizce konuşan için okunuş ipucu ("ts, as in cats") — Türkçe ipucunun çevirisi değil. */
  soundEn: string;
  /** Harfin neden zor/kolay olduğu — sadece tuzaklı harflerde dolu. */
  noteTr?: string;
  noteEn?: string;
  /** Örnek kelime, Latin yazımıyla. Mümkün olduğunca uygulamanın kendi A1 listesinden. */
  exampleLatin: string;
  /** Örnek kelimenin Türkçesi. */
  exampleTr: string;
  exampleEn: string;
}

/**
 * Kiril öğrenirken harfler zorluklarına göre üç kümeye ayrılır — ekranda bu
 * gruplama kullanılır, çünkü 30 harfi tek listede vermek A1 öğrencisini boğar.
 */
export type LetterGroup = 'same' | 'false_friend' | 'new';

export interface AlphabetGroup {
  id: LetterGroup;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  letters: AlphabetLetter[];
}
