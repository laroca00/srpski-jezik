import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { INITIAL_CATEGORIES, INITIAL_VOCABULARY } from '@data/initialData';
import type { VocabularyCategory, VocabularyItem } from '@/types/vocabulary';

// ---------------------------------------------------------------------------
// Kalıcı depolama çekirdeği. Bu dosya yalnızca BAĞLANTIYI, şema sürümünü ve
// tip sınırındaki dönüşümleri sahiplenir; domain'e özgü sorgular
// progressService / quizService / settingsService / achievementService /
// lessonService içinde, bu dosyadaki getDatabase() üzerine yazılır.
//
// Kelime ve kategori içeriği BURADA TUTULMAZ: değişmez bundled veri olduğu
// için bellekten servis edilir (gerekçesi aşağıda, ilgili bölümde).
// ---------------------------------------------------------------------------

const DATABASE_NAME = 'srpski.db';

/**
 * `PRAGMA user_version` ile takip edilen şema sürümü. Yeni sürümde
 * `migrateIfNeeded` içine bir `if (version < N)` bloğu eklenir — bloklar
 * sırayla çalıştığı için eski bir kurulum aradaki tüm adımlardan geçer.
 */
const CURRENT_USER_VERSION = 8;

/**
 * SQLite'ta tarih ve boolean tipi yok. Tarihler epoch milisaniye (INTEGER),
 * boolean'lar 0/1 olarak yazılır ve SADECE tip sınırında çevrilir — servisler
 * ham satır değil her zaman Date/boolean görür, aksi halde "bazen number
 * bazen Date" karışıklığı bütün katmanlara sızardı.
 */
export function toMillis(date: Date): number {
  return date.getTime();
}

export function toDate(millis: number): Date {
  return new Date(millis);
}

export function toSqlBool(value: boolean): number {
  return value ? 1 : 0;
}

export function fromSqlBool(value: number): boolean {
  return value === 1;
}

const CREATE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS user_progress (
  id TEXT PRIMARY KEY NOT NULL,
  word_id TEXT NOT NULL,
  status TEXT NOT NULL,
  times_reviewed INTEGER NOT NULL,
  last_reviewed_at INTEGER NOT NULL,
  confidence_level INTEGER NOT NULL,
  date_created INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_progress_status ON user_progress (status);
CREATE INDEX IF NOT EXISTS idx_user_progress_last_reviewed_at ON user_progress (last_reviewed_at);

CREATE TABLE IF NOT EXISTS quiz_history (
  id TEXT PRIMARY KEY NOT NULL,
  quiz_type TEXT NOT NULL,
  category_id TEXT NOT NULL,
  questions_total INTEGER NOT NULL,
  questions_correct INTEGER NOT NULL,
  incorrect_count INTEGER NOT NULL,
  skipped_count INTEGER NOT NULL,
  accuracy INTEGER NOT NULL,
  xp_earned INTEGER NOT NULL,
  is_perfect INTEGER NOT NULL,
  time_started INTEGER NOT NULL,
  time_taken INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quiz_history_time_started ON quiz_history (time_started);
CREATE INDEX IF NOT EXISTS idx_quiz_history_category_id ON quiz_history (category_id);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS unlocked_achievement (
  id TEXT PRIMARY KEY NOT NULL,
  unlocked_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  lesson_id TEXT PRIMARY KEY NOT NULL,
  completed_at INTEGER NOT NULL,
  best_accuracy REAL NOT NULL,
  times_completed INTEGER NOT NULL
);
`;

/**
 * Sürüm 2 (29 Eylül): kelime bazlı quiz performansı (zayıf kelimeler) ve gün
 * gün etkinlik kaydı (seri koruma + haftalık özet).
 *
 * word_stats: quiz_history yalnızca quiz ÖZETİ tutuyor, hangi kelimenin
 * yanlış yapıldığı oradan çıkarılamaz — ayrı kayıt şart.
 * daily_activity: seri sayacı settings'te duruyor ama "hangi günler aktifti"
 * bilgisi yok; haftalık özetin aktif gün şeridi ve korumayla kapatılan günler
 * (status = 'frozen') buraya yazılır.
 */
const SCHEMA_V2_SQL = `
CREATE TABLE IF NOT EXISTS word_stats (
  word_id TEXT PRIMARY KEY NOT NULL,
  correct_count INTEGER NOT NULL,
  incorrect_count INTEGER NOT NULL,
  consecutive_correct INTEGER NOT NULL,
  last_incorrect_at INTEGER,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_activity (
  day TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL
);
`;

/**
 * Sürüm 3 (29 Eylül): ders seviyeleri (1-5). Tamamlanmış her ders seviye 1'de
 * başlar — var olan tamamlanma kayıtları DEFAULT ile otomatik 1 olur, veri
 * taşıma gerekmez.
 */
const SCHEMA_V3_SQL = 'ALTER TABLE lesson_progress ADD COLUMN level INTEGER NOT NULL DEFAULT 1';

/**
 * Sürüm 4 (29 Eylül): İlerleme panelinin veri kaynakları.
 *
 * skill_stats: beceri başına (grammar / listening / reading…) sönümlenen
 * doğru/toplam sayaçları. quiz_history yalnızca özet, word_stats yalnızca
 * kelime tutuyor — "dinlemede ne kadar iyiyim" ikisinden de çıkarılamaz.
 * Sayaçlar REAL: her cevapta eskiler bir katsayıyla küçülür (bkz. utils/skills.ts).
 *
 * word_confusions: yanlış cevapta seçilen şık başka bir kelimeyse (kafa yerine
 * voda) o çift. "Sık karıştırdıkların" ekranı buradan okur.
 *
 * spoken_words: sesli tekrar edilen örnek cümlelerin kelimeleri — konuşma
 * puanlanmadığı için (bkz. Müfredat) beceri yüzdesi doğruluk değil kapsamdır.
 */
const SCHEMA_V4_SQL = `
CREATE TABLE IF NOT EXISTS skill_stats (
  skill TEXT PRIMARY KEY NOT NULL,
  correct REAL NOT NULL,
  total REAL NOT NULL,
  answered INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS word_confusions (
  word_id TEXT NOT NULL,
  confused_with TEXT NOT NULL,
  count INTEGER NOT NULL,
  last_at INTEGER NOT NULL,
  PRIMARY KEY (word_id, confused_with)
);

CREATE TABLE IF NOT EXISTS spoken_words (
  word_id TEXT PRIMARY KEY NOT NULL,
  times INTEGER NOT NULL,
  last_at INTEGER NOT NULL
);
`;

/**
 * Sürüm 5 (22 Kasım): hata defteri. Yanlış cevaplanan SORU olduğu gibi
 * (şıklar, kök, açıklama) JSON olarak saklanır; word_stats kelime başına sayaç
 * tuttuğu için "hangi soruda ne dedin, doğrusu neydi, neden" oradan
 * çıkarılamaz. Anahtar içerikten kurulur (bkz. utils/mistakeBook.mistakeKey).
 */
const SCHEMA_V5_SQL = `
CREATE TABLE IF NOT EXISTS mistake_book (
  key TEXT PRIMARY KEY NOT NULL,
  word_id TEXT NOT NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  selected_answer TEXT,
  wrong_count INTEGER NOT NULL,
  first_at INTEGER NOT NULL,
  last_at INTEGER NOT NULL
);
`;

/**
 * Sürüm 6 (24 Kasım): kelime defteri. Öğrencinin yer işaretine eklediği kelimeler;
 * yalnızca kimlik + zaman (kelimenin kendisi bundle'dan okunur, DB'ye kopyalanmaz).
 */
const SCHEMA_V6_SQL = `
CREATE TABLE IF NOT EXISTS saved_words (
  word_id TEXT PRIMARY KEY NOT NULL,
  saved_at INTEGER NOT NULL
);
`;

/** v7 (26 Kasım, Ö1): konu sınavı sonuçları; beceri dökümü JSON (TopicExamSkill → {correct,total}). */
const SCHEMA_V7_SQL = `
CREATE TABLE IF NOT EXISTS topic_exam_result (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  route TEXT NOT NULL,
  taken_at INTEGER NOT NULL,
  correct INTEGER NOT NULL,
  total INTEGER NOT NULL,
  breakdown_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_topic_exam_route ON topic_exam_result(route, taken_at);
`;

/**
 * v8 (30 Kasım): bitirilen rol yapma sahneleri. XP kaynağı (toplam ve bugünkü XP
 * quiz_history ile birlikte bundan okunur). quiz_history'ye yazılmadı: sahne bir
 * quiz değil, doğruluk / quiz sayısı istatistikleri ve başarımlar bozulurdu.
 */
const SCHEMA_V8_SQL = `
CREATE TABLE IF NOT EXISTS roleplay_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  scene_id TEXT NOT NULL,
  completed_at INTEGER NOT NULL,
  replies INTEGER NOT NULL,
  first_try INTEGER NOT NULL,
  xp_earned INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_roleplay_completed ON roleplay_history(completed_at);
`;

let transactionQueue: Promise<void> = Promise.resolve();

/**
 * Transaction'ları SIRAYA alır. expo-sqlite'ın withTransactionAsync'i aynı
 * bağlantıda eşzamanlı çağrılınca ikincisi "cannot start a transaction within
 * a transaction" ile reddediliyor — oturum sonunda kelime istatistiği ile
 * tekrar kaydı Promise.all içinde birlikte yazılırken cihazda yakalandı.
 * Transaction açan her yer bunu kullanmalı, db.withTransactionAsync'i değil.
 */
export function runInTransaction(work: (db: SQLiteDatabase) => Promise<void>): Promise<void> {
  const run = transactionQueue.then(async () => {
    const db = await getDatabase();
    await db.withTransactionAsync(() => work(db));
  });
  transactionQueue = run.catch(() => undefined);
  return run;
}

/** clearAllData için tek liste — yeni tablo eklenirse buraya da eklenmeli. */
const ALL_TABLES = [
  'user_progress',
  'quiz_history',
  'settings',
  'unlocked_achievement',
  'lesson_progress',
  'word_stats',
  'daily_activity',
  'skill_stats',
  'word_confusions',
  'spoken_words',
  'mistake_book',
  'saved_words',
  'topic_exam_result',
  'roleplay_history',
];

async function migrateIfNeeded(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version >= CURRENT_USER_VERSION) {
    return;
  }

  if (version < 1) {
    await db.execAsync(CREATE_SCHEMA_SQL);
  }

  if (version < 2) {
    await db.execAsync(SCHEMA_V2_SQL);
  }

  if (version < 3) {
    await db.execAsync(SCHEMA_V3_SQL);
  }

  if (version < 4) {
    await db.execAsync(SCHEMA_V4_SQL);
  }

  if (version < 5) {
    await db.execAsync(SCHEMA_V5_SQL);
  }

  if (version < 6) {
    await db.execAsync(SCHEMA_V6_SQL);
  }

  if (version < 7) {
    await db.execAsync(SCHEMA_V7_SQL);
  }

  if (version < 8) {
    await db.execAsync(SCHEMA_V8_SQL);
  }

  // Parametre bağlanamayan tek yer: PRAGMA yer tutucu kabul etmez. Değer
  // yerel bir sabit tamsayı olduğu için enjeksiyon yüzeyi yok.
  await db.execAsync(`PRAGMA user_version = ${CURRENT_USER_VERSION}`);
}

async function openAndMigrate(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  // WAL: flashcard'da her swipe bir yazma yapıyor, okuma yazmayı beklememeli.
  await db.execAsync('PRAGMA journal_mode = WAL');
  await migrateIfNeeded(db);
  return db;
}

let databasePromise: Promise<SQLiteDatabase> | null = null;

/**
 * Tekil bağlantı. Promise'in KENDİSİ önbelleğe alınır, açılmış veritabanı
 * değil — birden fazla servis aynı anda (ör. Promise.all içinde) çağırdığında
 * veritabanının iki kez açılıp iki kez migrate edilmesini önler.
 */
export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndMigrate().catch((error: unknown) => {
      // Başarısız açılış önbelleğe ALINMAZ: StartupErrorScreen'deki "Tekrar
      // Dene" aynı hatayı sonsuza kadar tekrar okumak yerine gerçekten
      // yeniden denemeli.
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

/**
 * Açılışta bir kere çağrılır (bkz. RootNavigator.runStartupTasks). Yapacak
 * seed işi yoktur — tek görevi veritabanını açıp şemayı güncel sürüme
 * getirmek, böylece ilk gerçek sorgu migration beklemez ve açılamama durumu
 * splash aşamasında yakalanır.
 */
export async function initializeDatabase(): Promise<void> {
  await getDatabase();
}

export async function closeDatabase(): Promise<void> {
  if (!databasePromise) {
    return;
  }
  const db = await databasePromise.catch(() => null);
  databasePromise = null;
  await db?.closeAsync();
}

// ---------------------------------------------------------------------------
// Kelime / kategori içeriği — bellekten, veritabanına hiç girmez
//
// Bu içerik salt okunur bundled veridir (vocabularyData.json): kullanıcı
// değiştirmez, dolayısıyla kalıcılığa ihtiyacı yok. Veritabanına kopyalanması
// eskiden bir TUZAK üretiyordu: seed "koleksiyon boş değilse" erken döndüğü
// için JSON'a eklenen yeni bir alan mevcut kurulumlara hiç ulaşmıyordu.
// Bellekten servis edilince JSON'daki her değişiklik ilk açılışta geçerli olur.
// (Aynı gerekçeyle conjugationData ve nounData da şema dışında tutuluyor.)
// ---------------------------------------------------------------------------

/** Paylaşılan diziyi dışarı vermemek için kopya döner — çağıran taraf sıralayıp filtreleyebilir. */
export async function getAllVocabulary(): Promise<VocabularyItem[]> {
  return [...INITIAL_VOCABULARY];
}

export async function getVocabularyByCategory(categoryId: string): Promise<VocabularyItem[]> {
  return INITIAL_VOCABULARY.filter((word) => word.category === categoryId);
}

/** serbian/turkish/english alanlarında büyük-küçük harf duyarsız alt dize araması. */
export async function searchVocabulary(query: string): Promise<VocabularyItem[]> {
  const needle = query.toLowerCase();
  return INITIAL_VOCABULARY.filter(
    (word) =>
      word.serbian.toLowerCase().includes(needle) ||
      word.turkish.toLowerCase().includes(needle) ||
      word.english.toLowerCase().includes(needle),
  );
}

/** Verilen id kümesindeki kelimeler — sıralama garanti edilmez, çağıran taraf kendi sırasını uygular. */
export async function getVocabularyByIds(ids: string[]): Promise<VocabularyItem[]> {
  const wanted = new Set(ids);
  return INITIAL_VOCABULARY.filter((word) => wanted.has(word.id));
}

export async function getVocabularyById(id: string): Promise<VocabularyItem | undefined> {
  return INITIAL_VOCABULARY.find((word) => word.id === id);
}

export async function getAllCategories(): Promise<VocabularyCategory[]> {
  return [...INITIAL_CATEGORIES];
}

export async function getCategoryById(id: string): Promise<VocabularyCategory | undefined> {
  return INITIAL_CATEGORIES.find((category) => category.id === id);
}

// ---------------------------------------------------------------------------
// Nükleer seçenek — tüm kullanıcı verisini siler (ör. Ayarlar > Verileri Sıfırla)
// ---------------------------------------------------------------------------

/**
 * KVKK/GDPR erişim ve taşıma hakkı: kullanıcının ürettiği her şey tablo tablo,
 * olduğu gibi. Kelime içeriği kullanıcı verisi olmadığı için dahil değil.
 */
export async function exportAllData(now: Date = new Date()): Promise<Record<string, unknown>> {
  const db = await getDatabase();
  const tables: Record<string, unknown[]> = {};
  for (const table of ALL_TABLES) {
    tables[table] = await db.getAllAsync(`SELECT * FROM ${table}`);
  }
  return { app: 'srpski-jezik', schemaVersion: CURRENT_USER_VERSION, exportedAt: now.toISOString(), tables };
}

/**
 * Kelime içeriği veritabanında olmadığı için silmenin ardından yeniden seed
 * etmek gerekmez — sıfırlama yalnızca kullanıcının ürettiği veriyi (ilerleme,
 * quiz geçmişi, ayarlar, başarımlar, ders tamamlamaları) hedefler.
 */
export async function clearAllData(): Promise<void> {
  await runInTransaction(async (db) => {
    for (const table of ALL_TABLES) {
      if (table === 'settings') continue;
      await db.execAsync(`DELETE FROM ${table}`);
    }
    // Abonelik öğrenme verisi değil, satın alınmış bir hak: sıfırlama onu silmemeli.
    await db.runAsync("DELETE FROM settings WHERE key NOT LIKE 'premium.%'");
  });
}
