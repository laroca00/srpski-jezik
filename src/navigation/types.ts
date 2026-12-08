import type { TopicExamRoute } from '@utils/topicExam';
import type { CompositeScreenProps, NavigatorScreenParams, ParamListBase } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { QuizAnswerRecord, QuizResultSummary } from '@/types/quiz';
import type { FlashcardScreenParams } from '@/types/flashcard';
import type { DrillSource } from '@data/drillSources';

// ---------------------------------------------------------------------------
// Home stack
// ---------------------------------------------------------------------------

export type HomeStackParamList = {
  Home: undefined;
  /** İstatistikler & başarımlar — Ana Sayfa'dan açılır. */
  Stats: undefined;
  /** Aralıklı tekrar oturumu (vadesi gelmiş kelimeler). */
  Review: undefined;
  /** Son 7 günün özeti — aktif günler, XP, zayıf kelimeler. */
  WeeklySummary: undefined;
  /** Günlük seri: hafta şeridi, koruma, kilometre taşı. */
  Streak: undefined;
  /** İlerleme paneli: CEFR seviyesi, beceri yüzdeleri, tekrar takvimi, karıştırılanlar. */
  Progress: undefined;
  /** Sık karıştırılan kelime çiftleri + hata pratiği. */
  Mistakes: undefined;
  /** Hata defteri: yanlış cevaplanan sorular, konuya göre gruplu + defterden quiz. */
  MistakeBook: undefined;
};

// ---------------------------------------------------------------------------
// Lessons stack — Units (müfredat) -> LessonDetail -> Flashcard/LessonQuiz.
// Browse (serbest gezinme) ve dilbilgisi ekranları da bu stack'te.
// ---------------------------------------------------------------------------

export type LessonSessionMode = 'lesson' | 'grammar' | 'review' | 'level' | 'test' | 'reading' | 'listening';

export type LessonsStackParamList = {
  /** Müfredat kökü: üniteler ve dersler. */
  Units: undefined;
  /** Tek ünitenin sayfası: başlık + dersler. */
  Unit: { unitId: string };
  /** Tek bir dersin tanıtımı — kelime listesi + başlat butonu. */
  LessonDetail: { lessonId: string };
  /**
   * Ders oturumu. mode:
   * - 'grammar': dilbilgisi dersinin sonundaki 12 soruluk konu testi (tamamlanınca ders biter)
   * - 'lesson': kelime dersinin ilk oturumu, kartlardan sonra çok aşamalı akış (tamamlanınca ders biter)
   * - 'review': ünite tekrar dersi (tamamlanınca ders biter)
   * - 'level':  kelime dersinin bir sonraki seviyesi (level = hedef seviye, 2-5)
   * - 'test':   kilitli üniteyi sınavla atlama (kendi 3 canı var)
   * - 'reading': diyalog / hikâye dersinin alıştırması (tamamlanınca ders biter)
   */
  LessonQuiz: { lessonId: string; mode?: LessonSessionMode; level?: number };
  LessonResult: { lessonId: string; summary: QuizResultSummary; mode?: LessonSessionMode; level?: number };
  /** Ders quizinin cevap dökümü. */
  ReviewLessonAnswers: { answers: QuizAnswerRecord[] };
  /** Konu sınavı (Ö1): 20 soru, geri bildirimsiz; sonu döküm ekranı. */
  TopicExam: { route: TopicExamRoute };
  TopicExamResult: { route: TopicExamRoute; answers: QuizAnswerRecord[] };
  /** Ünite sonu sınavı (Ö6): 15 soru, konu sınavının sınav modu; sonu döküm ekranı. */
  UnitExam: { unitId: string };
  UnitExamResult: { unitId: string; answers: QuizAnswerRecord[] };
  /** Müfredat dışı serbest gezinme: kategoriler, arama, dilbilgisi kısayolları. */
  Browse: { categoryId?: string } | undefined;
  Flashcard: FlashcardScreenParams;
  /** Kiril alfabesi öğrenme ekranı — 30 harf + yazım tercihi. */
  Alphabet: undefined;
  /** Fiil çekimi (şimdiki zaman) referans ekranı — 40 fiil. */
  Conjugation: undefined;
  /** İsim cinsiyeti (rod) referans ekranı — kural + istisnalar. */
  Gender: undefined;
  /** Geçmiş zaman (perfekat) referans ekranı — ortaç + özne uyumu. */
  PastTense: undefined;
  /** Akuzatif (nesne hâli) referans ekranı — -a → -u kuralı + değişmeyenler. */
  Accusative: undefined;
  /** Lokativ (bulunma hâli) referans ekranı — -u / -i, k → c değişimi, u / na. */
  Locative: undefined;
  Genitive: undefined;
  Instrumental: undefined;
  Dative: undefined;
  Vocative: undefined;
  Future: undefined;
  /** Şahıs zamirlerinin hâlleri: uzun / kısa biçim, klitik sırası. */
  Pronouns: undefined;
  /** Sayı + isim: 1 / 2-4 / 5+ kuralı, çoğul genitif, fiyat ve süre. */
  Numbers: undefined;
  /** Olumsuzluk ve soru: nisam / nemam / neću, ne + fiil, li ve da li, soru kelimeleri. */
  Negation: undefined;
  Plural: undefined;
  PluralCases: undefined;
  AdjectivePlural: undefined;
  Comparison: undefined;
  CaseAgreement: undefined;
  /** Sıfat uyumu referans ekranı — üç cins biçim, kayan a, düzensizler. */
  Adjective: undefined;
  /** Durum diyaloğu: replik replik okuma, sonunda alıştırma. Ders kimliği diyalogdan çözülür. */
  Dialogue: { dialogueId: string };
  /** Kısa hikâye: dokunulabilir cümleler, sonunda anlama soruları. */
  Story: { storyId: string };
  /** Dinleyerek anlama: hikâye metni gizli, cümleler sırayla çalınır, sonra sorular. */
  ListeningStory: { storyId: string };
  /** Rol yapma sahnesi: dallanan sohbet, öğrenci cevabını seçer. */
  /** lessonId: sahne 33. ünitedeki dersinden açıldıysa; sona ulaşınca o ders tamamlanır. */
  Roleplay: { sceneId: string; lessonId?: string };
  /** Tüm kelimeler: arama, kategori filtresi, harfe göre liste. */
  Dictionary: undefined;
  Phrasebook: undefined;
  SavedWords: undefined;
  Turkisms: undefined;
  Idioms: undefined;
  CultureHub: undefined;
  Drill: { source: DrillSource };
  /** Tek kelimenin sözlük sayfası: telaffuz, dilbilgisi, örnek, ilerleme. */
  WordDetail: { wordId: string };
};

// ---------------------------------------------------------------------------
// Quiz stack — QuizHome (seçenekler/geçmiş) -> Quiz (aktif) -> QuizResult
// ---------------------------------------------------------------------------

export type QuizStackParamList = {
  QuizHome: { categoryId?: string } | undefined;
  Quiz: { categoryId: string };
  QuizResult: { summary: QuizResultSummary };
  ReviewAnswers: { answers: QuizAnswerRecord[] };
  /** 60 saniyelik hızlı eşleştirme turu. */
  TimedMatch: undefined;
  SoundPairs: undefined;
  CyrillicBuilder: { script?: 'cyrillic' | 'latin' } | undefined;
  NumberListening: undefined;
};

// ---------------------------------------------------------------------------
// Bottom tabs — 4 tab: Home / Lessons / Quiz / Settings
// ---------------------------------------------------------------------------

export type SettingsStackParamList = {
  SettingsHome: undefined;
  SettingsProfile: undefined;
  SettingsAppearance: undefined;
  SettingsGoal: undefined;
  SettingsReminder: undefined;
  SettingsAudio: undefined;
  SettingsPrivacy: undefined;
  /** Seviye testini yeniden yapma (tam ekran, sekme çubuğu gizli). */
  SettingsPlacement: undefined;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  LessonsTab: NavigatorScreenParams<LessonsStackParamList> | undefined;
  QuizTab: NavigatorScreenParams<QuizStackParamList> | undefined;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList> | undefined;
};

/**
 * `useNavigation()` gibi generic-free hook çağrılarının otomatik tip alması için.
 * Bkz. https://reactnavigation.org/docs/typescript/#specifying-default-types-for-usenavigation-link-ref-etc
 */
declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- kalıtım yoluyla tip genişletme, üye eklemek gerekmiyor
    interface RootParamList extends MainTabParamList {}
  }
}

// ---------------------------------------------------------------------------
// Ekran prop yardımcıları — her ekran hem kendi stack'inin hem de üstündeki
// tab navigator'ın navigation/route tiplerine composite olarak erişir.
// ---------------------------------------------------------------------------

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, T>,
  BottomTabScreenProps<MainTabParamList, 'HomeTab'>
>;

export type LessonsStackScreenProps<T extends keyof LessonsStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<LessonsStackParamList, T>,
  BottomTabScreenProps<MainTabParamList, 'LessonsTab'>
>;

export type QuizStackScreenProps<T extends keyof QuizStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<QuizStackParamList, T>,
  BottomTabScreenProps<MainTabParamList, 'QuizTab'>
>;

export type SettingsStackScreenProps<T extends keyof SettingsStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<SettingsStackParamList, T>,
  BottomTabScreenProps<MainTabParamList, 'SettingsTab'>
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = BottomTabScreenProps<MainTabParamList, T>;

/**
 * navigationRef gibi generic yerlerde ParamList'i somutlaştırmadan kısıtlamak
 * için genel yardımcı (bkz. RootNavigator.tsx -> navigate helper).
 */
export type AppScreenParams<ParamList extends ParamListBase, RouteName extends keyof ParamList> = ParamList[RouteName];
