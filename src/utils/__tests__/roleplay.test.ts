import { ROLEPLAY_SCENES } from '@data/roleplayData';
import type { RoleplayScene } from '@/types/roleplay';
import {
  chooseRoleplay,
  finalTurns,
  getRoleplayNode,
  isRoleplayFinished,
  roleplayChoiceOrder,
  roleplayPaths,
  roleplayReplyRange,
  roleplayProblems,
  startRoleplay,
  type RoleplayState,
} from '@utils/roleplay';

const sceneById = (id: string): RoleplayScene => {
  const scene = ROLEPLAY_SCENES.find((item) => item.id === id);
  if (!scene) throw new Error(id);
  return scene;
};

/** Seçeneği Sırpça metniyle seç: test veri sırasına bağlı kalmasın. */
function pick(scene: RoleplayScene, state: RoleplayState, serbian: string) {
  const index = getRoleplayNode(scene, state.nodeId).choices.findIndex((choice) => choice.serbian === serbian);
  if (index < 0) throw new Error(`Seçenek yok: ${serbian}`);
  return chooseRoleplay(scene, state, index);
}

describe('rol yapma sahneleri', () => {
  it('yedi sahne: kafe, market, taksi, yol sorma, doktor, otel, telefon', () => {
    expect(ROLEPLAY_SCENES.map((scene) => scene.id)).toEqual([
      'rp_cafe', 'rp_market', 'rp_taxi', 'rp_directions', 'rp_doctor', 'rp_hotel', 'rp_phone',
    ]);
  });

  it.each(ROLEPLAY_SCENES.map((scene) => [scene.id, scene] as const))('%s: yapısal sorun yok', (_id, scene) => {
    expect(roleplayProblems(scene)).toEqual([]);
  });

  it.each(ROLEPLAY_SCENES.map((scene) => [scene.id, scene] as const))('%s: başlık, sahne ve rol iki dilde', (_id, scene) => {
    for (const text of [scene.titleTr, scene.titleEn, scene.sceneTr, scene.sceneEn, scene.otherTr, scene.otherEn, scene.icon]) {
      expect(text.trim()).not.toBe('');
    }
  });

  it.each(ROLEPLAY_SCENES.map((scene) => [scene.id, scene] as const))('%s: gerçekten dallanır ve düzeltme içerir', (_id, scene) => {
    const branching = scene.nodes.some((item) => {
      const nexts = item.choices.flatMap((choice) => (choice.kind === 'good' ? [choice.next] : []));
      return new Set(nexts).size >= 2;
    });
    expect(branching).toBe(true);
    expect(scene.nodes.some((item) => item.choices.some((choice) => choice.kind !== 'good'))).toBe(true);
  });

  it('sahnelerin hepsinde en az bir kaba seçenek de var (kibarlık öğretilir)', () => {
    const withRude = ROLEPLAY_SCENES.filter((scene) => scene.nodes.some((item) => item.choices.some((choice) => choice.kind === 'rude')));
    expect(withRude.length).toBeGreaterThanOrEqual(5);
  });

  /** Her sahnenin bütün yolları: tasarımdan elle yazıldı, kuraldan türetilmedi. */
  const EXPECTED_PATHS: Record<string, string[][]> = {
    rp_cafe: [
      ['order', 'food', 'more', 'pay', 'bye'],
      ['order', 'tea', 'more', 'pay', 'bye'],
    ],
    rp_market: [
      ['start', 'apples', 'more', 'pay', 'bye'],
      ['start', 'bread', 'more', 'pay', 'bye'],
    ],
    rp_taxi: [
      ['where', 'luggage', 'arrived', 'bye'],
      ['where', 'luggage', 'arrived', 'card'],
      ['where', 'center', 'arrived', 'bye'],
      ['where', 'center', 'arrived', 'card'],
    ],
    rp_directions: [
      ['help', 'station', 'thanks'],
      ['help', 'station', 'slower', 'thanks'],
      ['help', 'pharmacy', 'thanks'],
      ['help', 'pharmacy', 'far', 'thanks'],
    ],
    rp_doctor: [
      ['what', 'since', 'advice', 'bye'],
      ['what', 'since', 'advice', 'pharmacy'],
      ['what', 'throat', 'advice', 'bye'],
      ['what', 'throat', 'advice', 'pharmacy'],
    ],
    rp_hotel: [
      ['welcome', 'passport', 'room', 'lift'],
      ['welcome', 'passport', 'room', 'bye'],
      ['welcome', 'nights', 'room', 'lift'],
      ['welcome', 'nights', 'room', 'bye'],
    ],
    rp_phone: [
      ['hello', 'tonight', 'cinema', 'time', 'bye'],
      ['hello', 'tonight', 'cinema', 'tomorrow'],
    ],
  };

  it.each(Object.entries(EXPECTED_PATHS))('%s: her yol bir sona varır, yollar beklenen', (id, paths) => {
    expect(roleplayPaths(sceneById(id))).toEqual(paths);
  });
});

describe('ilerletme', () => {
  const cafe = sceneById('rp_cafe');

  it('kaba seçenek ilerletmez: aynı düğüm, hata sayısı artar, geri bildirim iki dilde', () => {
    const start = startRoleplay(cafe);
    const { state, outcome } = pick(cafe, start, 'Daj kafu.');
    expect(state.nodeId).toBe('order');
    expect(state.mistakes).toBe(1);
    expect(state.turns).toEqual([]);
    expect(outcome).toEqual(expect.objectContaining({ kind: 'corrected', tone: 'rude' }));
    if (outcome.kind === 'corrected') {
      expect(outcome.feedbackTr).toContain('Jednu kafu, molim');
      expect(outcome.feedbackEn).toContain('Jednu kafu, molim');
    }
  });

  it('uygun seçenek dalı seçer ve sohbete soru + cevabı ekler', () => {
    const tea = pick(cafe, startRoleplay(cafe), 'Imate li čaj?');
    expect(tea.state.nodeId).toBe('tea');
    expect(tea.outcome).toEqual({ kind: 'advanced', finished: false });
    expect(tea.state.turns.map((turn) => [turn.speaker, turn.text.serbian])).toEqual([
      ['other', 'Dobar dan! Izvolite, šta želite?'],
      ['you', 'Imate li čaj?'],
    ]);
    const coffee = pick(cafe, startRoleplay(cafe), 'Jednu kafu sa mlekom, molim.');
    expect(coffee.state.nodeId).toBe('food');
  });

  it('sahne baştan sona oynanır; yanlışlar sayılır, sonda kapanış repliği eklenir', () => {
    let state = startRoleplay(cafe);
    state = pick(cafe, state, 'Imate li čaj?').state;
    state = pick(cafe, state, 'Da, imam.').state;
    state = pick(cafe, state, 'Zeleni, molim.').state;
    state = pick(cafe, state, 'Ne.').state;
    state = pick(cafe, state, 'Račun, molim vas.').state;
    const last = pick(cafe, state, 'Izvolite. Hvala!');
    expect(last.outcome).toEqual({ kind: 'advanced', finished: true });
    expect(isRoleplayFinished(cafe, last.state)).toBe(true);
    expect(last.state.mistakes).toBe(2);
    // Dört cevap: çay ilk denemede; "Da, imam." ve "Ne." yanlış, ardından gelen iki cevap ilk denemede değil; hesap ilk denemede.
    expect(last.state.replies).toEqual([true, false, false, true]);
    const turns = finalTurns(cafe, last.state);
    expect(turns).toHaveLength(9);
    expect(turns[turns.length - 1]).toEqual({ speaker: 'other', text: expect.objectContaining({ serbian: 'Hvala vama. Prijatno!' }) });
  });

  it('bitmiş sahnede ve geçersiz indekste seçim yapılamaz', () => {
    const ended: RoleplayState = { sceneId: cafe.id, nodeId: 'bye', turns: [], mistakes: 0, replies: [], nodeMistakes: 0 };
    expect(() => chooseRoleplay(cafe, ended, 0)).toThrow();
    expect(() => chooseRoleplay(cafe, startRoleplay(cafe), 7)).toThrow();
  });

  it('durum değiştirilmez, yeni durum döner', () => {
    const start = startRoleplay(cafe);
    pick(cafe, start, 'Imate li čaj?');
    pick(cafe, start, 'Daj kafu.');
    expect(start).toEqual({ sceneId: 'rp_cafe', nodeId: 'order', turns: [], mistakes: 0, replies: [], nodeMistakes: 0 });
  });
});

describe('yapı denetimi bozuk sahneleri yakalar', () => {
  const t = (serbian: string) => ({ serbian, turkish: 'tr', english: 'en' });
  const base = (): RoleplayScene => ({
    id: 'fixture',
    titleTr: 'a', titleEn: 'a', sceneTr: 'a', sceneEn: 'a', otherTr: 'a', otherEn: 'a', icon: 'a',
    start: 'a',
    nodes: [
      { id: 'a', line: t('A'), choices: [{ kind: 'good', next: 'b', ...t('x') }, { kind: 'wrong', feedbackTr: 'f', feedbackEn: 'f', ...t('y') }] },
      { id: 'b', line: t('B'), choices: [] },
    ],
  });

  it('sağlam örnekte sorun yok', () => {
    expect(roleplayProblems(base())).toEqual([]);
  });

  it.each([
    ['olmayan düğüm', (scene: RoleplayScene) => { scene.nodes[0].choices[0] = { kind: 'good', next: 'zzz', ...t('x') }; }],
    ['döngü', (scene: RoleplayScene) => { scene.nodes[1].choices = [{ kind: 'good', next: 'a', ...t('p') }, { kind: 'good', next: 'b', ...t('q') }]; }],
    ['ulaşılamayan düğüm', (scene: RoleplayScene) => { scene.nodes.push({ id: 'c', line: t('C'), choices: [] }); }],
    ['tek seçenek', (scene: RoleplayScene) => { scene.nodes[0].choices.pop(); }],
    ['uygun seçenek yok', (scene: RoleplayScene) => { scene.nodes[0].choices[0] = { kind: 'rude', feedbackTr: 'f', feedbackEn: 'f', ...t('x') }; }],
    ['boş İngilizce', (scene: RoleplayScene) => { scene.nodes[1].line = { serbian: 'B', turkish: 'tr', english: ' ' }; }],
    ['eksik geri bildirim', (scene: RoleplayScene) => { scene.nodes[0].choices[1] = { kind: 'wrong', feedbackTr: 'f', feedbackEn: '', ...t('y') }; }],
    ['aynı seçenek iki kez', (scene: RoleplayScene) => { scene.nodes[0].choices[1] = { kind: 'wrong', feedbackTr: 'f', feedbackEn: 'f', ...t('x') }; }],
    ['olmayan başlangıç', (scene: RoleplayScene) => { scene.start = 'nope'; }],
    ['tekrar eden kimlik', (scene: RoleplayScene) => { scene.nodes.push({ id: 'b', line: t('B2'), choices: [] }); }],
  ] as const)('%s', (_name, breakIt) => {
    const scene = base();
    breakIt(scene);
    expect(roleplayProblems(scene)).not.toEqual([]);
  });
});

describe('ekran yardımcıları', () => {
  /** Cevap sayıları sahne tasarımından elle sayıldı (yukarıdaki yollarla aynı kaynaktan değil, düğüm adımlarından). */
  const EXPECTED_REPLIES: Record<string, { min: number; max: number }> = {
    rp_cafe: { min: 4, max: 4 },
    rp_market: { min: 4, max: 4 },
    rp_taxi: { min: 3, max: 3 },
    rp_directions: { min: 2, max: 3 },
    rp_doctor: { min: 3, max: 3 },
    rp_hotel: { min: 3, max: 3 },
    rp_phone: { min: 3, max: 4 },
  };

  it.each(Object.entries(EXPECTED_REPLIES))('%s: öğrenci beklenen sayıda cevap verir', (id, range) => {
    expect(roleplayReplyRange(sceneById(id))).toEqual(range);
  });

  it('seçenek sırası her indeksi tam bir kez içerir', () => {
    for (const count of [2, 3]) {
      for (let run = 0; run < 50; run++) {
        expect([...roleplayChoiceOrder(count)].sort()).toEqual(Array.from({ length: count }, (_, index) => index));
      }
    }
  });

  it('seçenek sırası gerçekten karışır: uygun seçenek (indeks 0) ilk sırada kalmayabilir', () => {
    // random() hep 0 → Fisher-Yates her adımda ilk elemanla takas eder: [1, 2, 0].
    expect(roleplayChoiceOrder(3, () => 0)).toEqual([1, 2, 0]);
    // random() 1'e yakın → hiçbir takas olmaz, veri sırası korunur.
    expect(roleplayChoiceOrder(3, () => 0.999)).toEqual([0, 1, 2]);
    const firsts = new Set(Array.from({ length: 200 }, () => roleplayChoiceOrder(3)[0]));
    expect(firsts).toEqual(new Set([0, 1, 2]));
  });
});
