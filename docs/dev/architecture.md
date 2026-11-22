# Mimari

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

## Teknoloji Yığını

- **Framework:** React Native + Expo (managed workflow, gerekmedikçe eject etme)
- **Dil:** TypeScript (strict mode, `any` yasak — gerekirse `unknown` + daraltma)
- **Navigasyon:** React Navigation v7 (Bottom Tabs + Native Stack) — dosya tabanlı Expo Router yerine bu yapı seçildi, çünkü tab içi stack'ler (Lessons: liste→flashcard, Quiz: home→quiz→result→review) ve `NavigationContainerRef` üzerinden imperative navigasyon ihtiyacı netleşti
- **State yönetimi:** Kalıcı olması gereken HER ŞEY (kelime ilerlemesi, quiz geçmişi, ayarlar) SQLite'ta (expo-sqlite) tutulur; ekranlar `useVocabulary`/`useProgress`/`useQuizHistory`/`useSettings`/`useGamification`/`useStatistics` hook'larıyla okur — global bir client-state kütüphanesi (Zustand/Redux) kasıtlı olarak **yok**: veritabanı zaten kalıcı+paylaşılan state kaynağı, ayrıca bir kopya tutmak veri senkronizasyon hatası riski taşır. Ekrana özel geçici state (ör. "şu an hangi kartı görüyorsun") sıradan `useState` ile çözülür. React Query de gerekmiyor (offline-first, sunucu senkronu yok — v1'de backend yok)
- **Animasyon:** React Native Reanimated **4** + `react-native-worklets` (Reanimated 4'te worklet dönüşümü ayrı pakete taşındı — babel.config.js'te plugin `react-native-worklets/plugin`, ESKİ `react-native-reanimated/plugin` DEĞİL) + `react-native-gesture-handler` (swipe/pan/drag gesture'ları için, kök `GestureHandlerRootView` ile sarmalı)
- **Gradient/görsel:** `expo-linear-gradient`, `expo-blur`, `react-native-svg` (progress ring gibi vektörel göstergeler için)
- **Ses:** `expo-audio` (kayıtlı telaffuz dosyaları + oynatma hızı/pause/replay için — imperative `createAudioPlayer` API'si kullanılıyor, `useAudioPlayer` hook'u DEĞİL, çünkü kaynak URI ancak async indirme sonrası belli oluyor), `expo-file-system` (indirilen MP3'lerin cache'lenmesi), `expo-speech` (fallback TTS) — **`expo-av` KULLANILMIYOR**: SDK 55'te tamamen kaldırıldı, `expo-audio`'ya geçildi (bkz. Ses Stratejisi)
- **Yerel depolama:** `expo-sqlite` (birinci taraf, SDK ile bakımlı) — 28 Eylül'de Realm'den göç edildi, bkz. aşağıdaki "Realm'den SQLite'a Göç"
- **Test:** Jest (`jest-expo` preset) + `@testing-library/react-native`
- **Lint/format:** ESLint 9 (flat config, `eslint-config-expo/flat`) — `.eslintrc` değil `eslint.config.js`
- **Path alias'ları:** `@/*`, `@components/*`, `@screens/*`, `@navigation/*`, `@services/*`, `@hooks/*`, `@context/*`, `@design/*`, `@data/*`, `@types/*`, `@utils/*` — `tsconfig.json`'da tanımlı, Metro bunları native destekliyor (ekstra babel plugin gerekmez). NOT: `@types/*` alias'ı npm'in `@types/xxx` (DefinitelyTyped) scope'uyla aynı önekte — pratikte çakışma yok (path mapping önce kontrol edilir, `@types/react` gibi paketler zaten import path'i olarak hiç kullanılmaz) ama kafa karıştırıcı olabileceği bilinerek seçildi (kullanıcının açık isteğiydi). **TS 6 bunu hata yapıyor** (TS6137: `@types/` önekli import yasak), bu yüzden import'lar `@/types/xxx` biçiminde yazılır; `@types/*` alias'ı tsconfig/jest'te duruyor ama kullanılamaz

## Mimari ve Klasör Yapısı (gerçek — diskteki yapıyla doğrulandı)

```
srpski-jezik/
├── .env.example, .gitignore, app.json, eas.json, babel.config.js
├── package.json, tsconfig.json, jest.config.js
├── test/mocks/           # expo-sqlite.js — native modülün Jest sahtesi
├── README.md                # kurulum rehberi, bilinen kısıtlar
├── scripts/                 # generate-audio.js, apply-audio-urls.js, export-legal.js, generate-brand-assets.js (elle çalıştırılır)
├── plugins/                 # withReleaseSigning.js — release'i upload anahtarıyla imzalayan config plugin
└── src/
    ├── App.tsx, index.tsx    # Giriş noktaları (font yükleme + native/JS splash geçişi)
    ├── design/                # colors.ts, typography.ts, spacing.ts, animations.ts, components.ts (aktif tema context/ThemeContext.tsx'te)
    ├── components/
    │   ├── common/             # Button, Card, Badge, Input, LoadingSpinner, ListGroup — design/components.ts tokenlarının gerçek implementasyonu
    │   ├── layout/              # ScreenContainer, SafeArea, TabBar
    │   ├── flashcard/           # FlashcardCard, AudioButton, ProgressBar, CategoryTabs
    │   ├── quiz/                # ExerciseSession (oturum iskeleti) + ChoiceExercise / TypeExercise / TileExercise / QuestionWordMatch (17 soru tipi) + CheckFooter (geri bildirim paneli) + OutOfHeartsPanel + QuizOptionButton
    │   ├── home/                # StatsWidget, ProgressRing, AchievementBanner
    │   ├── reading/             # DialogueBubble (okuma ekranı + "sıradaki cevap" sorusu), StoryPassage (dokunulabilir paragraf)
    │   └── (flat) AnimatedCounter, ConfettiBurst, PronunciationLabel, AchievementUnlockOverlay, SerbianText, ScriptToggle, GenderBadge — birden fazla domain'de kullanılan genel bileşenler
    ├── screens/               # Route başına TEK, flat dosya (alt klasör yok) — 28 ekran
    ├── navigation/            # RootNavigator, BottomTabNavigator, *StackNavigator, types.ts
    ├── services/              # databaseService (core), audioService, progressService, quizService, gamificationService, achievementService, settingsService, goalService, onboardingService, scriptService, lessonService, wordStatsService (zayıf kelimeler), weeklySummaryService, notificationService (günlük hatırlatma), heartsService, practiceService (kişisel pratik seçimi), timedMatchService, audioPreferenceService, mistakeBookService (hata defteri), placementService (seviye testi)
    ├── hooks/                 # useVocabulary, useProgress, useAudio, useGamification, useStatistics, useFlashcardGestures, useQuizHistory, useSettings, useDailyGoal, useReviewQueue, useScriptPreference, useLessons, useExerciseSession (oturum motorunun React tarafı), useSessionPrerequisites, useNow
    ├── context/               # AudioContext, GamificationContext, SettingsContext, ThemeContext
    ├── data/                  # vocabularyData.json (300 kelime, 15 kategori; bkz. 300 Kelimelik Liste), categoriesData.ts, alphabetData.ts (30 Kiril harfi), conjugationData.ts (40 fiil x 6 kişi), nounData.ts (isim cinsiyeti), lessonData.ts (10 ünite / 63 ders), adjectiveData.ts (23 sıfat, sıfat uyumu), dialogueData.ts (6 diyalog), storyData.ts (19 hikâye), vocativeData.ts (hitap edilen kişiler), lessonData.ts (29 ünite / 192 ders), initialData.ts (tipli giriş noktası)
    ├── types/                 # vocabulary, progress, quiz, achievement, flashcard, alphabet, grammar, lesson, navigation + index.ts barrel
    ├── utils/                 # randomizers (shuffle), xpCalculator, transliterate (Latin↔Kiril), gender (rod kuralı), pastTense (ortaç kuralı), accusative (akuzatif kuralı), answerMatch (yazma cevabı puanlama), sentenceOrder (cümle kurma), mistakeBook (hata defteri kuralları), placement (seviye testi puanlaması), streak (seri + koruma), weakWords (zayıflık kuralı), reminder (hatırlatma planı), session (oturum motoru), hearts (can kuralı), difficulty (ders seviyeleri), memory (hafıza gücü / aralıklı tekrar), dictionary (sözlük arama/sıralama), reading (okuma satırı → soru kelimesi), exerciseFeedback (geri bildirim metni), timedMatch, formatters, validators, constants — saf fonksiyonlar
    └── assets/                # images/ (programatik üretilmiş placeholder ikonlar), fonts/ ve sounds/ (README ile — gerçek dosya yok, bkz. Ses Stratejisi)
```

**Kullanıcının istediği yapıdan bilinçli sapmalar:** `QuizHomeScreen.tsx` (kategori seçim ekranı) ve `ReviewAnswersScreen.tsx` gerekliliği fark edilip eklendi (istenen listede yoktu ama navigasyon zinciri için zorunlu/istenmişti). `LessonsListScreen` → `LessonsScreen` olarak yeniden adlandırıldı (istenen dosya adıyla eşleşsin diye). `zustand` paketi kurulmadı (yukarıdaki State yönetimi notuna bkz.).

## Veri Kalıcılığı (SQLite)

Bağlantı, şema sürümü ve tip sınırı dönüşümleri `src/services/databaseService.ts`'te; domain sorguları onun üzerine kurulu servislerde (`progressService`, `quizService`, `settingsService`, `achievementService`, `lessonService`).

**Veritabanında YALNIZCA kullanıcının ürettiği veri var — 11 tablo** (`PRAGMA user_version` = 5):

- **user_progress** — `id = progress_<wordId>` (hesap/kullanıcı sistemi yok, tek yerel profil), `status: new|learning|known`, `times_reviewed`, `confidence_level` (1-5) — flashcard ekranındaki swipe kararları buraya yazılır, **uygulama kapansa da kaybolmaz**
- **quiz_history** — her tamamlanan quiz'in özeti (doğru/yanlış/atlanan, XP, süre) — Ayarlar'da "Verileri Sıfırla" ile veya 90 günden eski kayıtlar otomatik temizlenir (`quizService.cleanOldQuizHistory`)
- **settings** — key/value; ses ayarları (oynatma hızı, otomatik oynatma), tema tercihi, günlük hedef (`goal.dailyWords`), yazım tercihi (`script.preference`) ve onboarding durumu (`onboarding.completed`) burada — ayrı tablo açmaya değmeyen her skaler tercih buraya yazılır, `useSettings()` genel amaçlı erişim sağlar
- **lesson_progress** — `lesson_id` + `completed_at` + `best_accuracy` + `times_completed` + `level` (v3, 1-5 ders seviyesi; ALTER ile eklendi, var olan kayıtlar DEFAULT 1). Yalnızca TAMAMLANMA kaydedilir; "kilitli/açık" durumu kaydedilmez, ders sırasından türetilir (bkz. Müfredat).
- **word_stats** (v2) — kelime başına quiz performansı: `correct_count`, `incorrect_count`, `consecutive_correct`, `last_incorrect_at`. quiz_history yalnızca ÖZET tuttuğu için hangi kelimenin yanlış yapıldığı başka yerden çıkarılamaz. Zayıf kelime modu buradan okur (bkz. Zayıf Kelimeler).
- **daily_activity** (v2) — `day` (YYYY-MM-DD, yerel) + `status: active|frozen`. Seri sayacı settings'te duruyor ama "hangi günler aktifti" bilgisi yoktu; haftalık özetin gün şeridi ve korumayla kapatılan günler buradan okunur.
- **skill_stats** (v4) — beceri başına (`grammar` / `listening` / `reading`) sönümlenen doğru/toplam sayaçları (REAL) + cevap sayısı. İlerleme panelinin yüzdeleri buradan (bkz. İlerleme Paneli).
- **word_confusions** (v4) — `word_id` + `confused_with` + `count`: yanlış cevapta seçilen şık başka bir kelimeye aitse o çift.
- **spoken_words** (v4) — sesli tekrar edilen örnek cümlelerin kelimesi; konuşma yüzdesi (kapsam) buradan.
- **mistake_book** (v5, 22 Kasım) — hata defteri: `key` (içerikten kurulan soru anahtarı, bkz. `utils/mistakeBook.mistakeKey`) + `question` (sorunun kendisi JSON olarak: şıklar, kök, açıklama) + `selected_answer` + `wrong_count` + `first_at` / `last_at` + `topic`. En fazla 200 satır; taşınca en eski görülen silinir. JSON tip sınırında `parseStoredQuestion` ile denetlenerek okunur; tanınmayan satır atlanır (bkz. learning.md, Hata Defteri).
- **unlocked_achievement** — `id` + `unlocked_at`; hangi başarımın ne zaman açıldığı. Başarım **tanımları** kodda sabit (`achievementService.ts`, 6 adet), açılma **anı** burada kalıcı — böylece "yeni açıldı" kutlaması (`AchievementUnlockOverlay`) her açılışta tekrar tetiklenmiyor

**Kelime ve kategori içeriği veritabanına HİÇ girmez.** Salt okunur bundled veridir (`vocabularyData.json`), kullanıcı değiştirmez, dolayısıyla kalıcılığa ihtiyacı yok — `databaseService` bu sorguları doğrudan bellekten servis eder. Kopyalanması eskiden bir tuzak üretiyordu: seed "koleksiyon boş değilse" erken döndüğü için JSON'a eklenen yeni bir alan mevcut kurulumlara hiç ulaşmıyordu. Bellekten servis edilince JSON'daki her değişiklik ilk açılışta geçerli olur. (Aynı gerekçeyle `conjugationData` ve `nounData` da şema dışında.)

**Tip sınırı kuralı:** SQLite'ta tarih ve boolean tipi yok. Tarihler epoch milisaniye (INTEGER), boolean'lar 0/1 olarak yazılır ve **sadece** `databaseService`'teki `toDate`/`toMillis`/`toSqlBool`/`fromSqlBool` ile çevrilir — servisler ham satır değil her zaman `Date`/`boolean` görür. Satır arayüzleri (`ProgressRow`, `QuizHistoryRow`, …) snake_case sütun adlarını taşır ve ilgili servisin içinde yaşar; dışarı camelCase kayıt tipleri (`UserProgressRecord`, `QuizHistoryEntry`, `LessonProgressEntry`) çıkar.

**Migration stratejisi:** `databaseService.migrateIfNeeded` `PRAGMA user_version`'a bakar ve eksik adımları sırayla uygular — yeni sürümde `if (version < N)` bloğu eklenir, eski bir kurulum aradaki tüm bloklardan geçer. `ALTER TABLE ADD COLUMN` ve veri taşıma bu bloklara elle yazılır.

**Transaction'lar sıraya alınır:** transaction açan her yer `databaseService.runInTransaction`'ı kullanır, `db.withTransactionAsync`'i doğrudan değil. expo-sqlite aynı bağlantıda eşzamanlı iki transaction'ın ikincisini "cannot start a transaction within a transaction" ile reddediyor; oturum sonunda kelime istatistiği ile tekrar kaydı `Promise.all` içinde yazılırken cihazda yakalandı.

**Bağlantı tekilliği:** `getDatabase()` açılmış veritabanını değil **promise'in kendisini** önbelleğe alır — birden fazla servis aynı anda (`Promise.all` içinde) çağırdığında iki kez açılıp iki kez migrate edilmesini bu önler. Başarısız açılış önbelleğe alınmaz, böylece `StartupErrorScreen`'deki "Tekrar Dene" gerçekten yeniden dener.

İçerik ile kod ayrı tutulur — yeni kelime eklemek kod değişikliği gerektirmez, sadece `vocabularyData.json`'a veri eklemek yeterlidir.

## Ses Stratejisi

1. **Üretim (offline, elle çalıştırılır):** `scripts/generate-audio.js` Google Cloud TTS ile her A1 kelimesi için bir MP3 üretir (22kHz, mono). Kendi GCP API anahtarınla `.env`'e `GOOGLE_TTS_API_KEY` koyup çalıştırman gerekir.
2. **Dağıtım:** 130 dosya (~30-40MB) uygulamaya bundle edilmiyor — bir cloud storage bucket'ına (Firebase Storage / GCS / S3) yüklenip `scripts/apply-audio-urls.js` ile `vocabularyData.json`'daki `audio_url` alanları dolduruluyor.
3. **İndirme + cache:** `audioService.ts`, bir kelime ilk çalındığında `audio_url`'i `expo-file-system` ile cihazın documents dizinine indirip cache'liyor; sonraki çalmalar ağ isteği yapmıyor (tam offline). **Import `expo-file-system/legacy` olmalı** — SDK 54+ ile kök export File/Directory API'sine geçti ve `getInfoAsync`/`downloadAsync` gibi eski fonksiyonlar çağrıldıklarında exception fırlatıyor (28 Eylül'de cihazda bu hatayla karşılaşıldı, cache temizliği çöküyordu). Kalıcı çözüm File/Directory API'sine taşımak — ayrı bir görev.
4. **Cache temizliği:** `context/AudioContext.tsx`'teki `AudioProvider` açılışta 30 günden eski cache dosyalarını temizliyor (`audioService.cleanOldCache`).
5. **Fallback:** `audio_url` yoksa veya indirme başarısız olursa `expo-speech` ile cihaz üstü TTS (`sr-RS`) devreye giriyor — kullanıcı asla sessiz kalmıyor.
6. **Tek ses kuralı:** `AudioProvider`, aynı anda yalnızca bir `AudioPlayer`'ın (expo-audio) çalmasını garanti eder (yeni bir ses başlarken önceki serbest bırakılır).
