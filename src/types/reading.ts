/**
 * Okuma içeriği: durum diyalogları ve kısa hikâyeler. Kelime verisi gibi
 * salt okunur bundled veridir, veritabanına girmez. Sırpça metin yalnızca
 * Latin yazımıyla tutulur; Kiril gösterim utils/transliterate.ts ile anında
 * türetilir.
 */

/** Diyalogda konuşan: karşıdaki kişi (garson, doktor…) ya da öğrencinin kendisi. */
export type DialogueRole = 'other' | 'you';

export interface DialogueLine {
  role: DialogueRole;
  serbian: string;
  turkish: string;
  english: string;
  /**
   * Yalnızca `you` repliklerinde: "sıradaki cevabı seç" sorusunun yanlış
   * şıkları. Doluysa replik sorulur. Şıklar elle seçilir, diyalogdaki öteki
   * repliklerden otomatik ÇEKİLMEZ: alışveriş gibi gevşek bir sohbette
   * "Kartla ödeyebilir miyim?" hemen her yerde makul bir cevaptır, yani
   * otomatik şık birden fazla doğru cevap üretirdi.
   */
  replyDistractors?: string[];
}

export interface Dialogue {
  id: string;
  titleTr: string;
  titleEn: string;
  /** Sahne: kim, nerede ("Bir restoranda garsonla konuşuyorsun"). */
  sceneTr: string;
  sceneEn: string;
  /** Karşıdaki kişinin rolü, konuşma balonunun etiketi ("Garson"). */
  otherTr: string;
  otherEn: string;
  /** Ionicons adı. */
  icon: string;
  lines: DialogueLine[];
}

export interface StorySentence {
  serbian: string;
  turkish: string;
  english: string;
}

export interface ComprehensionQuestion {
  promptTr: string;
  promptEn: string;
  /** İLK şık doğru cevaptır; soru üretilirken karıştırılır. */
  optionsTr: string[];
  optionsEn: string[];
  /** Cevabın metinde geçtiği cümlenin sırası (`sentences` dizisinde, 0'dan). */
  evidence: number;
}

export interface Story {
  id: string;
  titleTr: string;
  titleEn: string;
  /** Ionicons adı. */
  icon: string;
  sentences: StorySentence[];
  questions: ComprehensionQuestion[];
}
