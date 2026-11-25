import { buildInbox, clockTime, countUnread, INBOX_ACHIEVEMENT_DAYS, type InboxInput } from '@utils/inbox';
import { getMessages } from '@/i18n';

const t = getMessages('tr');
// Çarşamba 25 Kasım 2026, 15:00 (yerel saat).
const NOW = new Date(2026, 10, 25, 15, 0);

function input(overrides: Partial<InboxInput> = {}): InboxInput {
  return {
    t,
    now: NOW,
    reminder: { enabled: true, hour: 20, minute: 0 },
    goal: 10,
    studiedToday: 0,
    streak: 0,
    dueCount: 0,
    achievements: [],
    ...overrides,
  };
}

const kinds = (items: ReturnType<typeof buildInbox>) => items.map((item) => item.kind);

describe('bildirim kutusu', () => {
  it('saati gelmemiş bugünkü hatırlatıcı "bugün 20:00" diye en üstte', () => {
    const items = buildInbox(input({ dueCount: 4 }));
    expect(items[0].kind).toBe('reminder');
    expect(items[0].status).toBe('upcoming');
    expect(items[0].body).toBe("Bugün 20:00'da hatırlatacağım.");
    expect(items[0].date).toEqual(new Date(2026, 10, 25, 20, 0));
  });

  it('saati geçmiş hatırlatıcı "gönderildi" olur', () => {
    const items = buildInbox(input({ reminder: { enabled: true, hour: 9, minute: 30 } }));
    const reminder = items.find((item) => item.kind === 'reminder');
    expect(reminder?.status).toBe('sent');
    expect(reminder?.body).toBe("09:30'da gönderildi.");
  });

  it('hedef bittiyse ya da hatırlatıcı kapalıysa hatırlatıcı satırı yok (bildirim de kurulmuyor)', () => {
    expect(kinds(buildInbox(input({ studiedToday: 10 })))).not.toContain('reminder');
    expect(kinds(buildInbox(input({ reminder: { enabled: false, hour: 20, minute: 0 } })))).not.toContain('reminder');
  });

  it('hedef tamamsa tebrik, seri uyarısı değil; hiç çalışılmadıysa ve seri varsa uyarı', () => {
    expect(kinds(buildInbox(input({ studiedToday: 12, streak: 5 })))).toEqual(['goal']);
    const risk = buildInbox(input({ streak: 5, reminder: { enabled: false, hour: 20, minute: 0 } }));
    expect(kinds(risk)).toEqual(['streak']);
    expect(risk[0].title).toBe('5 günlük serin bugün bekliyor');
    // Bugün biraz çalışıldıysa seri zaten güvende.
    expect(kinds(buildInbox(input({ streak: 5, studiedToday: 3, reminder: { enabled: false, hour: 20, minute: 0 } })))).toEqual([]);
  });

  it('tekrar sırası, haftalık özet yalnızca pazar ve pazartesi', () => {
    expect(kinds(buildInbox(input({ dueCount: 7, reminder: { enabled: false, hour: 20, minute: 0 } })))).toEqual(['review']);
    const sunday = new Date(2026, 10, 29, 10, 0);
    const monday = new Date(2026, 10, 30, 10, 0);
    const off = { enabled: false, hour: 20, minute: 0 };
    expect(kinds(buildInbox(input({ now: sunday, reminder: off })))).toEqual(['weekly']);
    expect(kinds(buildInbox(input({ now: monday, reminder: off })))).toEqual(['weekly']);
    expect(kinds(buildInbox(input({ reminder: off })))).toEqual([]);
  });

  it(`başarımlar son ${INBOX_ACHIEVEMENT_DAYS} gün, yeniden eskiye`, () => {
    const achievements = [
      { id: 'old', title: 'Eski', description: '', unlockedAt: new Date(2026, 9, 1) },
      { id: 'a', title: 'İlk ders', description: 'd', unlockedAt: new Date(2026, 10, 20, 9, 0) },
      { id: 'b', title: 'Seri 3', description: 'd', unlockedAt: new Date(2026, 10, 24, 21, 0) },
    ];
    const items = buildInbox(input({ achievements, reminder: { enabled: false, hour: 20, minute: 0 } }));
    expect(items.map((item) => item.id)).toEqual(['achievement-b', 'achievement-a']);
    expect(items[0].title).toBe('Başarım açıldı: Seri 3');
  });

  it('okunmamış: en son açılıştan sonra zamanı gelenler; gelecekteki hatırlatıcı sayılmaz', () => {
    const items = buildInbox(
      input({
        dueCount: 3,
        achievements: [{ id: 'a', title: 'A', description: '', unlockedAt: new Date(2026, 10, 25, 11, 0) }],
      }),
    );
    // review (bugün 00:00), achievement (11:00), upcoming reminder (20:00)
    expect(countUnread(items, null, NOW)).toBe(2);
    expect(countUnread(items, new Date(2026, 10, 25, 10, 0), NOW)).toBe(1);
    expect(countUnread(items, new Date(2026, 10, 25, 12, 0), NOW)).toBe(0);
  });

  it('saat iki haneli', () => {
    expect(clockTime(new Date(2026, 0, 1, 7, 5))).toBe('07:05');
  });
});
