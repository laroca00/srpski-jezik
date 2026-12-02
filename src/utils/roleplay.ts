import type { RoleplayChoice, RoleplayNode, RoleplayScene, RoleplayText } from '@/types/roleplay';

/**
 * Rol yapma sahnesinin saf ilerletme mantığı (ekran durumu tutmaz, yalnızca
 * bir sonraki durumu hesaplar). Uygun seçenek düğümü değiştirir ve sohbete
 * iki replik ekler (karşı tarafın sorusu + öğrencinin cevabı); yanlış ya da
 * kaba seçenek düğümü DEĞİŞTİRMEZ, hata sayısını artırır ve geri bildirim
 * döndürür: öğrenci aynı soruya yeniden cevap verir.
 */

export interface RoleplayTurn {
  speaker: 'other' | 'you';
  text: RoleplayText;
}

export interface RoleplayState {
  sceneId: string;
  nodeId: string;
  /** Şimdiye kadarki sohbet (geçilmiş düğümlerin replikleri ve verilen cevaplar). */
  turns: RoleplayTurn[];
  /** Yanlış ya da kaba seçim sayısı. */
  mistakes: number;
  /** Verilen her cevap için: ilk denemede mi (o replikte yanlış / kaba seçim olmadan). XP ve beceri buradan. */
  replies: boolean[];
  /** Şu anki replikte yapılan yanlış / kaba seçim sayısı (cevap verilince sıfırlanır). */
  nodeMistakes: number;
}

export type RoleplayOutcome =
  | { kind: 'advanced'; finished: boolean }
  | { kind: 'corrected'; tone: 'wrong' | 'rude'; feedbackTr: string; feedbackEn: string };

export function getRoleplayNode(scene: RoleplayScene, nodeId: string): RoleplayNode {
  const found = scene.nodes.find((item) => item.id === nodeId);
  if (!found) throw new Error(`Sahnede düğüm yok: ${scene.id}/${nodeId}`);
  return found;
}

export function startRoleplay(scene: RoleplayScene): RoleplayState {
  return { sceneId: scene.id, nodeId: scene.start, turns: [], mistakes: 0, replies: [], nodeMistakes: 0 };
}

export function isEndNode(roleplayNode: RoleplayNode): boolean {
  return roleplayNode.choices.length === 0;
}

export function isRoleplayFinished(scene: RoleplayScene, state: RoleplayState): boolean {
  return isEndNode(getRoleplayNode(scene, state.nodeId));
}

/** Seçimin sonucu: yeni durum ve ne olduğu. Bitmiş sahnede seçim yapılamaz. */
export function chooseRoleplay(
  scene: RoleplayScene,
  state: RoleplayState,
  choiceIndex: number,
): { state: RoleplayState; outcome: RoleplayOutcome } {
  const current = getRoleplayNode(scene, state.nodeId);
  const choice = current.choices[choiceIndex];
  if (!choice) throw new Error(`Geçersiz seçim: ${scene.id}/${current.id}#${choiceIndex}`);
  if (choice.kind !== 'good') {
    return {
      state: { ...state, mistakes: state.mistakes + 1, nodeMistakes: state.nodeMistakes + 1 },
      outcome: { kind: 'corrected', tone: choice.kind, feedbackTr: choice.feedbackTr, feedbackEn: choice.feedbackEn },
    };
  }
  const turns: RoleplayTurn[] = [...state.turns, { speaker: 'other', text: current.line }, { speaker: 'you', text: choice }];
  const next = getRoleplayNode(scene, choice.next);
  return {
    state: { ...state, nodeId: next.id, turns, replies: [...state.replies, state.nodeMistakes === 0], nodeMistakes: 0 },
    outcome: { kind: 'advanced', finished: isEndNode(next) },
  };
}

/** Sahnenin sonu: kapanış repliği de sohbete eklenmiş hâli (özet ekranı için). */
export function finalTurns(scene: RoleplayScene, state: RoleplayState): RoleplayTurn[] {
  const last = getRoleplayNode(scene, state.nodeId);
  return isEndNode(last) ? [...state.turns, { speaker: 'other', text: last.line }] : state.turns;
}

const MIN_CHOICES = 2;
const MAX_CHOICES = 3;

function textProblems(where: string, text: RoleplayText): string[] {
  return (['serbian', 'turkish', 'english'] as const).filter((key) => text[key].trim() === '').map((key) => `${where}: boş ${key}`);
}

function choiceProblems(where: string, choice: RoleplayChoice): string[] {
  const problems = textProblems(where, choice);
  if (choice.kind !== 'good' && (choice.feedbackTr.trim() === '' || choice.feedbackEn.trim() === '')) {
    problems.push(`${where}: geri bildirim iki dilde değil`);
  }
  return problems;
}

/**
 * Sahnenin yapısal sorunları (boş liste = sağlam). Sınananlar: düğüm
 * kimlikleri tekil, başlangıç ve her `next` var olan bir düğüm, her düğüm
 * başlangıçtan ulaşılabilir, sona ermeyen her düğümde 2-3 seçenek ve en az
 * bir uygun seçenek, uygun seçeneklerle döngü yok (her yol bir sona varır),
 * aynı düğümde iki seçenek aynı Sırpça metni taşımaz, her metin üç dilde dolu.
 */
export function roleplayProblems(scene: RoleplayScene): string[] {
  const problems: string[] = [];
  const ids = scene.nodes.map((item) => item.id);
  const known = new Set(ids);
  if (known.size !== ids.length) problems.push(`${scene.id}: tekrar eden düğüm kimliği`);
  if (!known.has(scene.start)) return [...problems, `${scene.id}: başlangıç düğümü yok (${scene.start})`];

  for (const item of scene.nodes) {
    const where = `${scene.id}/${item.id}`;
    problems.push(...textProblems(where, item.line));
    if (isEndNode(item)) continue;
    if (item.choices.length < MIN_CHOICES || item.choices.length > MAX_CHOICES) problems.push(`${where}: ${item.choices.length} seçenek`);
    if (!item.choices.some((choice) => choice.kind === 'good')) problems.push(`${where}: uygun seçenek yok`);
    const serbian = item.choices.map((choice) => choice.serbian);
    if (new Set(serbian).size !== serbian.length) problems.push(`${where}: aynı seçenek iki kez`);
    item.choices.forEach((choice, index) => {
      problems.push(...choiceProblems(`${where}#${index}`, choice));
      if (choice.kind === 'good' && !known.has(choice.next)) problems.push(`${where}#${index}: olmayan düğüm ${choice.next}`);
    });
  }
  if (problems.length > 0) return problems;

  // Uygun seçeneklerin grafiği döngüsüz olmalı: derinlik öncelikli arama, "yolda" işaretiyle.
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (id: string): boolean => {
    const mark = state.get(id);
    if (mark === 'visiting') return false;
    if (mark === 'done') return true;
    state.set(id, 'visiting');
    const ok = getRoleplayNode(scene, id).choices.every((choice) => choice.kind !== 'good' || visit(choice.next));
    state.set(id, 'done');
    return ok;
  };
  if (!visit(scene.start)) problems.push(`${scene.id}: uygun seçeneklerde döngü var`);
  for (const id of ids) if (!state.has(id)) problems.push(`${scene.id}/${id}: başlangıçtan ulaşılamıyor`);
  return problems;
}

/** Başlangıçtan her sona giden bütün yollar (düğüm kimlikleri dizisi); test ve özet için. */
export function roleplayPaths(scene: RoleplayScene): string[][] {
  const walk = (id: string, path: string[]): string[][] => {
    const item = getRoleplayNode(scene, id);
    const here = [...path, id];
    if (isEndNode(item)) return [here];
    const nexts = [...new Set(item.choices.flatMap((choice) => (choice.kind === 'good' ? [choice.next] : [])))];
    return nexts.flatMap((next) => walk(next, here));
  };
  return walk(scene.start, []);
}

/**
 * Bir sahnede öğrencinin kaç cevap vereceği (en kısa ve en uzun yol):
 * Serbest çalışma satırındaki "3-4 cevap" bilgisi. Yol uzunluğu düğüm
 * sayısıdır; cevap sayısı ondan bir eksik (son düğümde seçenek yok).
 */
export function roleplayReplyRange(scene: RoleplayScene): { min: number; max: number } {
  const replies = roleplayPaths(scene).map((path) => path.length - 1);
  return { min: Math.min(...replies), max: Math.max(...replies) };
}

/**
 * Seçeneklerin ekrandaki sırası: veri indekslerinin karıştırılmış dizisi
 * (Fisher-Yates). Veride uygun seçenek hep ilk sırada yazılı; ekran bunu
 * düğüm başına bir kez karıştırır. `random` testte sabitlenebilsin diye
 * dışarıdan verilir.
 */
export function roleplayChoiceOrder(count: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
