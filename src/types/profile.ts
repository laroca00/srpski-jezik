/**
 * Arayüzün ve birincil çevirinin dili. Sırpça burada yok: öğrenilen dil,
 * açıklama dili değil.
 */
export type AppLanguage = 'tr' | 'en';

/**
 * Tek yerel profil. Hesap sistemi gelene kadar "misafir" profil budur; giriş
 * eklendiğinde aynı alanlar hesaba bağlanacak.
 */
export interface UserProfile {
  /** Boş string = isim verilmedi; karşılamalar isimsiz biçime düşer. */
  name: string;
  language: AppLanguage;
  /**
   * Kullanıcı iki dili de biliyor: kelime karşılıkları ve örnek cümleler
   * diğer dilde de gösterilir. Quiz şıkları yine yalnızca `language` ile
   * sorulur, iki dilli şık cevabı ele verir.
   */
  bilingual: boolean;
  /** Seçilen avatarın kimliği (`data/avatars.ts`); null = seçilmedi, baş harf gösterilir. */
  avatar: string | null;
}
