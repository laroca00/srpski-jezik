import { PIXEL_AVATARS } from './pixelAvatars';

/**
 * Kilim madalyonları (2 Aralık): Pirot kilimi motifleri, kendi renk takımıyla.
 * Dersler yolunda tekrar dersinin durağı. İlk sürümde seçilebilir avatardı;
 * sahibin isteğiyle avatarlar piksel karakterlere geçti (`pixelAvatars.ts`),
 * eski kayıtlı kimlikler yine çizilir. Kimlikler kalıcıdır.
 */

/** Motifin biçimi: 9 × 9 ilmeklik ızgarada hangi hücrenin hangi halkaya düştüğü. */
export type AvatarMotif = 'rhombus' | 'cross' | 'star' | 'checker';

/** Renkler tema token'larının adı; çizimde temadan çözülür (hex yok). */
export type AvatarTone = 'emerald' | 'brass' | 'clay' | 'slate' | 'wine' | 'ink';

export interface AvatarSpec {
  id: string;
  motif: AvatarMotif;
  /** Zemin, sonra dıştan içe halkalar. */
  ground: AvatarTone;
  rings: readonly AvatarTone[];
}

export const KILIM_MOTIFS: readonly AvatarSpec[] = [
  { id: 'rhombus-emerald', motif: 'rhombus', ground: 'emerald', rings: ['brass', 'clay', 'ink'] },
  { id: 'cross-clay', motif: 'cross', ground: 'clay', rings: ['brass', 'ink'] },
  { id: 'star-slate', motif: 'star', ground: 'slate', rings: ['brass', 'emerald'] },
  { id: 'checker-wine', motif: 'checker', ground: 'wine', rings: ['brass', 'clay'] },
  { id: 'rhombus-brass', motif: 'rhombus', ground: 'brass', rings: ['wine', 'emerald', 'ink'] },
  { id: 'cross-emerald', motif: 'cross', ground: 'emerald', rings: ['ink', 'brass'] },
  { id: 'star-wine', motif: 'star', ground: 'wine', rings: ['clay', 'brass'] },
  { id: 'checker-slate', motif: 'checker', ground: 'slate', rings: ['emerald', 'brass'] },
];

/** Seçilebilir avatarlar: piksel karakterler. */
export const AVATARS = PIXEL_AVATARS;

const IDS = new Set([...KILIM_MOTIFS.map((avatar) => avatar.id), ...PIXEL_AVATARS.map((avatar) => avatar.id)]);

/** Kayıtlı kimlik geçerli mi: piksel karakter ya da eski kilim avatarı. */
export function isAvatarId(value: string | null | undefined): value is string {
  return typeof value === 'string' && IDS.has(value);
}

export function getAvatar(id: string | null | undefined): AvatarSpec | undefined {
  return KILIM_MOTIFS.find((avatar) => avatar.id === id);
}

/** Izgaranın kenarı (tek sayı, ortası tek hücre). */
export const AVATAR_GRID = 9;
const CENTER = (AVATAR_GRID - 1) / 2;

/**
 * Hücrenin hangi halkaya düştüğü (0 = dış halka); -1 = zemin. Saf kural, çizim
 * ve test aynı yerden okur.
 */
export function motifRing(motif: AvatarMotif, row: number, col: number, ringCount: number): number {
  const dx = Math.abs(col - CENTER);
  const dy = Math.abs(row - CENTER);
  const diamond = dx + dy;
  switch (motif) {
    case 'rhombus': {
      // Basamaklı baklava: her iki ilmekte bir halka.
      if (diamond > 3) return -1;
      return Math.min(ringCount - 1, Math.floor((3 - diamond) / 1.5));
    }
    case 'cross': {
      // Kollu haç: ortada kare göbek.
      if (dx <= 1 && dy <= 1) return Math.min(1, ringCount - 1);
      if ((dx === 0 && dy <= 3) || (dy === 0 && dx <= 3)) return 0;
      return -1;
    }
    case 'star': {
      // Sekiz köşeli yıldız: baklava + eğik kare, göbekte ikinci renk.
      if (diamond <= 1) return Math.min(1, ringCount - 1);
      if (diamond <= 3 || (dx <= 2 && dy <= 2)) return 0;
      return -1;
    }
    case 'checker': {
      // Damalı baklava: baklavanın içinde ilmek ilmek iki renk.
      if (diamond > 3) return -1;
      return diamond % 2 === 0 ? 0 : Math.min(1, ringCount - 1);
    }
  }
}
