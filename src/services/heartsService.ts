import { getServerState, rewardHeartOnServer, spendHeartOnServer, type ServerView } from './serverService';

/**
 * Canlar sunucuda (bkz. serverService, docs/dev/server.md): dolum sunucu
 * saatiyle hesaplanır, cihaz saatini ileri almak can vermez. Kural sunucudaki
 * SQL'de ve `utils/hearts.ts`'te aynı.
 */
export interface HeartsView {
  hearts: number;
  /** Bir sonraki canın geleceği an, CİHAZ saatiyle; can tamsa null. */
  nextRefillAt: number | null;
  /** false: sunucuya ulaşılamadı, sayı son bilinen değer. */
  online: boolean;
}

function toHearts(view: ServerView): HeartsView {
  return { hearts: view.hearts, nextRefillAt: view.nextRefillAt, online: view.online };
}

export async function getHearts(): Promise<HeartsView> {
  return toHearts(await getServerState());
}

export async function spendHeart(): Promise<HeartsView> {
  return toHearts(await spendHeartOnServer());
}

/** 'practice': pratik oturumu bitti; 'ad': ödüllü reklam izlendi. Günlük sınırı sunucu uygular. */
export async function rewardHeart(reason: 'practice' | 'ad'): Promise<HeartsView> {
  return toHearts(await rewardHeartOnServer(reason));
}
