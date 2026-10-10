/** LessonsStackParamList.Flashcard route parametreleri (bkz. navigation/types.ts). */
export interface FlashcardScreenParams {
  categoryId: string;
  categoryName: string;
  /**
   * Ders modu: verildiğinde kategori sekmeleri gizlenir, deste yalnızca bu
   * kelimelerden oluşur.
   */
  lessonId?: string;
  /** Ders modunda çalışılacak kelimeler (müfredattaki sırayla). */
  wordIds?: string[];
  /**
   * Ders akışının ilk adımı: deste bitince ders TAMAMLANMAZ, alıştırma
   * oturumuna (LessonQuiz 'lesson') geçilir. Yoksa (tamamlanmış dersin
   * kartlarını tekrar etmek) deste bitince ders tamamlanmış sayılır.
   */
  flow?: boolean;
}
