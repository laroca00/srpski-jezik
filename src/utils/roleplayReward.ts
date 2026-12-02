/**
 * Rol yapma sahnesinin ödülü (backlog "Roleplay XP ve beceri") — saf kural.
 *
 * XP tamamlanan replik başına: ilk denemede uygun cevap tam puan, düzeltmeden sonra
 * verilen cevap yarım. Quizdeki doğru cevabın taban XP'siyle aynı ölçek (BASE_XP);
 * seri ve hız bonusu yok (sohbet zamana karşı değil). Yarım puan bilinçli: yanlış
 * deneyen öğrenci de sohbeti bitirdi, sıfır vermek oyunu cezaya çevirirdi.
 *
 * Beceri: her cevap okuma becerisine bir cevap olarak yazılır (ilk denemede =
 * doğru). Diyalog dersindeki "doğru cevabı seç" sorusu (`dialogue_reply`) da
 * okumaya yazılıyor; rol yapmada da öğrenci karşısındakinin repliğini okuyup
 * cevabı seçer, sesli bir şey söylemez. Konuşma yüzdesi sesli tekrarın kapsamı
 * olduğu için ona yazılmaz (bkz. learning.md).
 */
import { BASE_XP } from './xpCalculator';

export const ROLEPLAY_XP_FIRST_TRY = BASE_XP;
export const ROLEPLAY_XP_CORRECTED = Math.round(BASE_XP / 2);

export interface RoleplayReward {
  xp: number;
  /** İlk denemede verilen cevap sayısı. */
  firstTry: number;
  /** Bütün cevaplar. */
  replies: number;
}

export function roleplayReward(replies: readonly boolean[]): RoleplayReward {
  const firstTry = replies.filter(Boolean).length;
  return {
    xp: firstTry * ROLEPLAY_XP_FIRST_TRY + (replies.length - firstTry) * ROLEPLAY_XP_CORRECTED,
    firstTry,
    replies: replies.length,
  };
}
