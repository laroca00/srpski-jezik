import type { TopicExamRoute } from '@utils/topicExam';
import type { VocabularyItem } from './vocabulary';

export type QuizQuestionType =
  | 'multiple_choice'
  | 'word_match'
  | 'pronunciation'
  | 'fill_blank'
  | 'script_match'
  /** Latin kelime gösterilir, doğru Kiril yazımı seçilir; şıklar bir harfi benzeriyle değişmiş yazımlar (Ö5 sınavı). */
  | 'script_write'
  | 'conjugation'
  /** Zamir + mastar gösterilir, çekimli biçim klavyeyle yazılır ("ja ___" → govorim). */
  | 'conjugation_typing'
  | 'gender'
  /** Sıfat isme uydurulur: "___ jakna" → crvena (üç cins biçimden biri). */
  | 'adjective'
  | 'past_tense'
  | 'accusative'
  /** Edat + boşluk ("Ja sam u ___") → ismin lokativi. */
  | 'locative'
  /** Kalıp + boşluk ("Nema ___", "Dolazim iz ___") → ismin genitifi. */
  | 'genitive'
  /** Kalıp + boşluk ("Idem sa ___", "Pišem ___") → ismin instrumentali. */
  | 'instrumental'
  /** Kalıp + boşluk ("Pomažem ___", "Idem prema ___") → ismin datifi. */
  | 'dative'
  /** Selam/teşekkür kalıbı + boşluk ("Zdravo, ___!") → ismin vokativi. */
  | 'vocative'
  /** Gelecek zaman: "Ona ___ raditi" (yardımcı) ya da "___ sutra. (mi)" (kaynaşık biçim). */
  | 'future'
  /** Şahıs zamiri: "Volim ___." → te (kısa), "Idem sa ___." → tobom (uzun), "Dajem ___ sutra." → ti ga (sıra). */
  | 'pronoun'
  /** Sayı + isim: "Imam pet ___." → stolova, "Dve ___, molim." → kafe. */
  | 'count'
  /** Olumsuzluk ve soru: "Ja ___ umoran." → nisam, "___ vi srpski?" → Govorite li, "Gde ___?" → si. */
  | 'negation'
  /** Çoğul: "Ovo su ___." → stolovi (yalın), "Vidim ___." → stolove (akuzatif). */
  | 'plural'
  /** Karşılaştırma: "Ova kafa je ___ od one." → bolja; "Voz je brži ___ autobusa." → od. */
  | 'comparison'
  | 'typing'
  | 'sentence_order'
  | 'translate_bank'
  | 'reverse_bank'
  | 'listen_order'
  | 'dictation'
  /** Dinle ve sesli tekrar et — puanlanmaz, kullanıcı söylediğini onaylar (bkz. SpeakExercise). */
  | 'speak'
  /** Bir önerme gösterilir ("Kafa = kahve", "mi govorim"), doğru mu yanlış mı seçilir. */
  | 'true_false'
  /** Karşılık gösterilir, Sırpçası şıklardan seçilir — multiple_choice'un ters yönü. */
  | 'translate_choice'
  /** Alfabe testi: harf gösterilir, öteki alfabedeki karşılığı seçilir (bkz. utils/alphabetQuiz). */
  | 'letter_to_latin'
  | 'letter_to_cyrillic'
  /** Diyalog: önceki replikler gösterilir, öğrencinin sıradaki cevabı Sırpça şıklardan seçilir. */
  | 'dialogue_reply'
  /** Hikâye: metin gösterilir, arayüz dilindeki anlama sorusu cevaplanır. */
  | 'reading_comprehension'
  /** Dinleyerek anlama: metin GÖSTERİLMEZ, hikâye yeniden dinlenebilir; aynı anlama sorusu. */
  | 'listening_comprehension'
  /** Konu sınavı (Ö1): dört cümleden hâl biçimi yanlış olanı seçilir; şıklar tam cümle. */
  | 'error_spot'
  /**
   * Konu sınavı (Ö3): tam bir cümle verilir, dönüştürülmüş hâlinde boşluk doldurulur
   * ("Ja čekam autobus." → "Mi ___ autobus."). Şıklı; neye dönüştüğü `transformTo`.
   */
  | 'transform';

/** Konu sınavının alt becerileri (Ö1, bkz. utils/topicExam). `transform` yalnız fiil konularında (Ö3). */
export type TopicExamSkill = 'recognition' | 'context' | 'production' | 'statement' | 'transform' | 'error_spot';

/** Dönüştürme sorusunun yönü: özne (tekil ↔ çoğul), geçmiş zaman, gelecek zaman, olumsuz. */
export type TransformKind = 'person' | 'past' | 'future' | 'negative';

/**
 * Oturumun aşama etiketleri. Kelime dersi akışı (bkz. quizService.generateLessonFlow)
 * ilk beşini sırayla kullanır; okuma dersleri `dialogue` / `comprehension` ile başlar.
 */
export type LessonStage = 'listening' | 'translation' | 'grammar' | 'speaking' | 'quiz' | 'dialogue' | 'comprehension';

/** Okuma sorularında soru kökünün üstünde gösterilen metin parçası (replik ya da hikâye cümlesi). */
export interface PassageLine {
  /** Sırpça, Latin yazımıyla (gösterimde kullanıcının alfabesine çevrilir). */
  text: string;
  /** Diyalogda konuşanın etiketi ("Garson", "Sen"); hikâyede yok. */
  speaker?: string;
  /** Diyalogda öğrencinin kendi repliği — balon sağa yaslanır. */
  isYou?: boolean;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  word: VocabularyItem;
  /**
   * word_match için: bloktaki 4 kelimenin TÜMÜNÜN aktif dildeki karşılığı (her 4 soru için aynı dizi).
   * sentence_order için: cümlenin karıştırılmış kelime kutucukları (correctAnswer bunların doğru sıradaki birleşimi).
   * typing için: boş — cevap serbest yazılır.
   * Diğer tipler için: 1 doğru + dikkat dağıtıcılar, karıştırılmış.
   */
  options: string[];
  correctAnswer: string;
  /**
   * Soru kökünde gösterilecek boşluklu bağlam metni. fill_blank'te tam bir
   * Sırpça cümle ("Moje ime je ___"), conjugation'da zamir + boşluk ("ja ___").
   */
  contextSentence?: string;
  /**
   * true_false için: kelimeye iliştirilen iddia (anlam ya da cinsiyet) — "Kafa = kahve".
   * Boşluklu sorudan türetilen önermede yok; orada önerme contextSentence'ın kendisi.
   */
  claim?: string;
  /** Cevaptan sonra gösterilen kural açıklaması (cinsiyet, akuzatif) — soru üretildiği anki arayüz dilinde. */
  explanation?: string;
  /** Sorudan ÖNCE gösterilen kısa kural kartı — ders akışında dilbilgisi aşamasının ilk sorusunda. */
  tip?: string;
  /**
   * Hâl sorusunda talimat hâlin adını söylemez ("Cümleyi tamamla"): karışık quizde ve
   * önceki hâllerin karıştığı modül testinde öğrenci hâli edattan/fiilden çıkarmalı.
   */
  hideCase?: boolean;
  /** Hata bulmanın şıkları cümle değil "voda = вода" yazım çiftleri (Kiril sınavı, Ö5). */
  scriptSpot?: boolean;
  /** Hâl sorusunun üretim hâli: şık yok, biçim yazılır (puanlama gradeConjugatedForm). Seviye 4-5. */
  typed?: boolean;
  /** Okuma sorularında: diyalogun önceki replikleri ya da hikâyenin tamamı. */
  passage?: PassageLine[];
  /** Hikâye sorusunda cevabın geçtiği cümle (passage içindeki sıra) — cevaptan SONRA vurgulanır. */
  passageHighlight?: number;
  /** Dinleyerek anlama sorusunda yeniden çalınabilen hikâye metni (ekranda gösterilmez). */
  listeningText?: string;
  /** Konu sınavında sorunun ölçtüğü alt beceri; sonuç dökümü buna göre. */
  examSkill?: TopicExamSkill;
  /**
   * Konu sınavının konusu (Ö7). Hata defteri konuyu tipten değil buradan okur:
   * sınavın doğru/yanlış, hata bulma ve dönüştürme soruları tipinden konu vermez.
   */
  examRoute?: TopicExamRoute;
  /**
   * transform sorusunda: kaynak cümle, doğru biçimle ("Ja čekam autobus na stanici.").
   * Olumsuzluk sınavının havuzunda örnek cümleden kurulan negation sorusu da taşır
   * (dönüştürmeye çevrilebilir demek); öteki tipler bu alanı göstermez.
   */
  transformFrom?: string;
  /** transform sorusunda dönüşümün yönü (talimat buna göre). */
  transformTo?: TransformKind;
}

/** word_match'in 4'lü blok halinde işlenmesi dışında her grup tek bir soru içerir. */
export interface QuizQuestionGroup {
  type: QuizQuestionType;
  questions: QuizQuestion[];
  /** Yalnızca ders akışında: ekranda aşama etiketi gösterilir. */
  stage?: LessonStage;
}

export interface QuizSession {
  id: string;
  categoryId: string;
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  score: number;
  xpEarned: number;
  accuracy: number;
  timeStarted: Date;
}

export type AnswerOutcome = 'correct' | 'incorrect' | 'skipped';

export interface QuizAnswerRecord {
  questionId: string;
  /** Kelime bazlı istatistik (zayıf kelimeler) bu id'ye yazılır. */
  wordId: string;
  type: QuizQuestionType;
  serbian: string;
  correctAnswer: string;
  /**
   * Sorunun boşluklu kökü (conjugation: "ja ___", fill_blank: cümle). İnceleme
   * ekranında hangi kişinin/bağlamın sorulduğu bu olmadan anlaşılmıyor.
   */
  prompt?: string;
  selectedAnswer?: string;
  outcome: AnswerOutcome;
  xpAwarded: number;
  timeTakenMs: number;
  /** Yanlıştan sonra sona eklenen tekrar sorusu — doğruluk hesabına girmez. */
  isRetry?: boolean;
  /** Sorunun kural açıklaması: geri bildirimsiz sınavın sonunda yanlışların yanında gösterilir. */
  explanation?: string;
  /** Konu sınavı alt becerisi (bkz. QuizQuestion.examSkill). */
  examSkill?: TopicExamSkill;
}

/** quiz_history satırının düz (UI-dostu) karşılığı. */
export interface QuizHistoryEntry {
  id: string;
  quizType: string;
  categoryId: string;
  questionsTotal: number;
  questionsCorrect: number;
  incorrectCount: number;
  skippedCount: number;
  accuracy: number;
  xpEarned: number;
  isPerfect: boolean;
  timeStarted: Date;
  timeTaken: number;
}

export interface QuizResultSummary {
  categoryId: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  /** 0-100 */
  accuracy: number;
  xpEarned: number;
  perfectBonusXp: number;
  isPerfect: boolean;
  answers: QuizAnswerRecord[];
  /** Oturum motorundan (bkz. utils/session.ts); eski özetlerde yok. */
  mistakes?: number;
  maxCombo?: number;
  timeTakenSeconds?: number;
  outcome?: 'won' | 'out_of_hearts';
}
