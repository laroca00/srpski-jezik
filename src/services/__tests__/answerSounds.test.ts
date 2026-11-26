const created: { source: unknown; play: jest.Mock; seekTo: jest.Mock; volume: number }[] = [];

jest.mock('expo-audio', () => ({
  createAudioPlayer: (source: unknown) => {
    const player = { source, volume: 1, play: jest.fn(), seekTo: jest.fn(() => Promise.resolve()) };
    created.push(player);
    return player;
  },
}));

jest.mock('../../../assets/sounds/correct.wav', () => 'correct-file', { virtual: true });
jest.mock('../../../assets/sounds/wrong.wav', () => 'wrong-file', { virtual: true });

// eslint-disable-next-line @typescript-eslint/no-require-imports
const sounds: typeof import('@services/answerSounds') = require('@services/answerSounds');

const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

describe('cevap sesleri', () => {
  beforeEach(() => {
    sounds.setAnswerSoundsEnabled(true);
    created.forEach((player) => {
      player.play.mockClear();
      player.seekTo.mockClear();
    });
  });

  it('doğruda doğru, yanlışta yanlış dosyası; başa sarıp çalar', async () => {
    const played = () => created.filter((player) => player.play.mock.calls.length > 0).map((player) => player.source);
    sounds.playAnswerSound(true);
    await flush();
    expect(played()).toEqual(['correct-file']);
    const correct = created.find((player) => player.source === 'correct-file');
    expect(correct?.seekTo).toHaveBeenCalledWith(0);
    expect(correct!.volume).toBeLessThan(1);
    correct!.play.mockClear();
    sounds.playAnswerSound(false);
    await flush();
    expect(played()).toEqual(['wrong-file']);
  });

  it('oyuncu bir kez yaratılır, sonraki çalışlar onu yeniden kullanır', async () => {
    const before = created.length;
    sounds.playAnswerSound(true);
    sounds.playAnswerSound(true);
    await flush();
    expect(created.length).toBe(before);
  });

  it('ayar kapalıyken hiçbir şey çalmaz', async () => {
    sounds.setAnswerSoundsEnabled(false);
    sounds.playAnswerSound(true);
    sounds.playAnswerSound(false);
    await flush();
    expect(created.every((player) => player.play.mock.calls.length === 0)).toBe(true);
    expect(sounds.answerSoundsEnabled()).toBe(false);
  });
});
