import { getMessages } from '@/i18n';
import { REMINDER_DAYS_AHEAD, formatReminderTime, planReminders } from '@utils/reminder';
import { isOrderableSentence, tokenizeSentence } from '@utils/sentenceOrder';
import { INITIAL_VOCABULARY } from '@data/initialData';

const base = { t: getMessages('tr'), hour: 20, minute: 0, goal: 10, studiedToday: 3, streak: 0 };

describe('günlük hatırlatma planı', () => {
  it('saat gelmediyse ve hedef bitmediyse bugün + sonraki günler planlanır', () => {
    const plan = planReminders({ ...base, now: new Date(2026, 8, 29, 9, 0) });
    expect(plan).toHaveLength(REMINDER_DAYS_AHEAD + 1);
    expect(plan[0].date).toEqual(new Date(2026, 8, 29, 20, 0));
    expect(plan[0].body).toContain('Bugün 7 kelime kaldı');
  });

  it('hedef bittiyse bugün sessiz kalınır', () => {
    const plan = planReminders({ ...base, studiedToday: 10, now: new Date(2026, 8, 29, 9, 0) });
    expect(plan).toHaveLength(REMINDER_DAYS_AHEAD);
    expect(plan[0].date).toEqual(new Date(2026, 8, 30, 20, 0));
  });

  it('saat geçtiyse bugünkü hatırlatma kurulmaz', () => {
    const plan = planReminders({ ...base, now: new Date(2026, 8, 29, 21, 0) });
    expect(plan[0].date).toEqual(new Date(2026, 8, 30, 20, 0));
  });

  it('seri 2+ günse bugünkü başlık seriyi söyler; ileriki günler söylemez', () => {
    const plan = planReminders({ ...base, streak: 6, now: new Date(2026, 8, 29, 9, 0) });
    expect(plan[0].title).toBe('6 günlük serin bozulmasın');
    expect(plan.slice(1).every((reminder) => !reminder.title.includes('seri'))).toBe(true);
  });

  it('İngilizce profilde bildirim metni İngilizcedir (tekil/çoğul dâhil)', () => {
    const plan = planReminders({ ...base, t: getMessages('en'), goal: 4, studiedToday: 3, streak: 6, now: new Date(2026, 8, 29, 9, 0) });
    expect(plan[0].title).toBe('Keep your 6-day streak alive');
    expect(plan[0].body).toBe('1 word left today — a few minutes is enough.');
  });

  it('her gün aynı yerel saatte kurulur (ay sonunu da geçerek)', () => {
    const plan = planReminders({ ...base, now: new Date(2026, 9, 28, 22, 0) });
    expect(plan.every((reminder) => reminder.date.getHours() === 20 && reminder.date.getMinutes() === 0)).toBe(true);
    expect(plan.map((reminder) => reminder.date.getDate())).toEqual([29, 30, 31, 1, 2, 3, 4]);
  });

  it('saat biçimi', () => {
    expect(formatReminderTime(9, 0)).toBe('09:00');
  });
});

describe('cümle kurma parçalayıcı', () => {
  it('noktalamayı atar, büyük harfi korur', () => {
    expect(tokenizeSentence('Zdravo, kako si?')).toEqual(['Zdravo', 'kako', 'si']);
  });

  it('3-7 kelimelik cümleleri kabul eder', () => {
    expect(isOrderableSentence('Riba je zdrava hrana.')).toBe(true);
    expect(isOrderableSentence('Hvala!')).toBe(false);
    expect(isOrderableSentence('Jedan dva tri četiri pet šest sedam osam.')).toBe(false);
  });

  it('kelime havuzunun çoğunluğu cümle kurma sorusuna uygundur', () => {
    const orderable = INITIAL_VOCABULARY.filter((word) => isOrderableSentence(word.exampleSerbianFull));
    expect(orderable.length).toBeGreaterThan(INITIAL_VOCABULARY.length / 2);
  });
});

describe('hatırlatmada günün kelimesi', () => {
  it('ileriki günler o günün kelimesini sorar, bugünkü kişisel mesaj kalır', () => {
    const plan = planReminders({ ...base, now: new Date(2026, 8, 29, 9, 0), wordFor: (date) => `kelime${date.getDate()}` });
    expect(plan[0].body).toContain('Bugün 7 kelime kaldı');
    expect(plan[1].title).toBe('Günün kelimesi: kelime30');
    expect(plan[2].title).toBe('Günün kelimesi: kelime1');
  });

  it('kelime yoksa genel mesaja döner', () => {
    const plan = planReminders({ ...base, now: new Date(2026, 8, 29, 9, 0), wordFor: () => null });
    expect(plan[1].title).toBe(getMessages('tr').reminder.defaultTitle);
  });
});
