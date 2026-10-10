import {
  addDaysToKey,
  advanceStreak,
  buildStreakWeek,
  daysBetweenKeys,
  nextStreakMilestone,
  settleStreak,
  toLocalDateKey,
  type StreakState,
} from '@utils/streak';

const state = (overrides: Partial<StreakState> = {}): StreakState => ({
  lastActiveDate: '2026-09-20',
  current: 3,
  longest: 3,
  freezes: 0,
  ...overrides,
});

describe('seri ve seri koruma', () => {
  it('ilk açılışta seri 1 başlar', () => {
    const { state: next } = advanceStreak(state({ lastActiveDate: null, current: 0, longest: 0 }), '2026-09-21');
    expect(next).toMatchObject({ current: 1, longest: 1, lastActiveDate: '2026-09-21' });
  });

  it('aynı gün ikinci açılış hiçbir şey değiştirmez', () => {
    const before = state();
    expect(advanceStreak(before, '2026-09-20').state).toBe(before);
  });

  it('ertesi gün seri +1', () => {
    expect(advanceStreak(state(), '2026-09-21').state.current).toBe(4);
  });

  it('kaçırılan gün kadar koruma varsa seri devam eder ve korumalar harcanır', () => {
    const result = advanceStreak(state({ freezes: 2 }), '2026-09-23'); // 21 ve 22 kaçtı
    expect(result.state).toMatchObject({ current: 4, freezes: 0 });
    expect(result.frozenDates).toEqual(['2026-09-21', '2026-09-22']);
    expect(result.streakLost).toBe(false);
  });

  it('koruma yetmezse seri 1\'e döner ve korumalar yakılmaz', () => {
    const result = advanceStreak(state({ freezes: 1 }), '2026-09-23');
    expect(result.state).toMatchObject({ current: 1, freezes: 1, longest: 3 });
    expect(result.frozenDates).toEqual([]);
    expect(result.streakLost).toBe(true);
  });

  it('her 7. günde bir koruma kazanılır, en fazla 2', () => {
    expect(advanceStreak(state({ current: 6, freezes: 0 }), '2026-09-21')).toMatchObject({
      freezeEarned: true,
      state: { current: 7, freezes: 1 },
    });
    expect(advanceStreak(state({ current: 13, freezes: 2 }), '2026-09-21')).toMatchObject({
      freezeEarned: false,
      state: { current: 14, freezes: 2 },
    });
    expect(advanceStreak(state({ current: 7, freezes: 0 }), '2026-09-21').freezeEarned).toBe(false);
  });

  it('en uzun seri güncellenir', () => {
    expect(advanceStreak(state({ current: 9, longest: 9 }), '2026-09-21').state.longest).toBe(10);
  });

  it('saat geri alınırsa seriye dokunulmaz', () => {
    const before = state();
    expect(advanceStreak(before, '2026-09-18').state).toBe(before);
    expect(settleStreak(before, '2026-09-18').state).toBe(before);
  });

  it('seri bugün uzarsa extendedToday işaretlenir, aynı gün ikinci oturumda işaretlenmez', () => {
    const first = advanceStreak(state(), '2026-09-21');
    expect(first.extendedToday).toBe(true);
    expect(advanceStreak(first.state, '2026-09-21').extendedToday).toBe(false);
  });

  describe('açılışta kapatma (settleStreak)', () => {
    it('dün çalışıldıysa bugün hiçbir şey değişmez — seri yalnızca risk altında', () => {
      const before = state();
      expect(settleStreak(before, '2026-09-21').state).toBe(before);
    });

    it('uygulamayı açmak seriyi UZATMAZ', () => {
      expect(settleStreak(state(), '2026-09-21').state.current).toBe(3);
      expect(settleStreak(state(), '2026-09-21').extendedToday).toBe(false);
    });

    it('kaçırılan günleri korumayla kapatır, bugünü aktif saymaz', () => {
      const result = settleStreak(state({ freezes: 2 }), '2026-09-23'); // 21 ve 22 kaçtı
      expect(result.state).toMatchObject({ current: 3, freezes: 0, lastActiveDate: '2026-09-22' });
      expect(result.frozenDates).toEqual(['2026-09-21', '2026-09-22']);
      // Ardından bugün oturum biterse seri devam eder.
      expect(advanceStreak(result.state, '2026-09-23').state.current).toBe(4);
    });

    it('koruma yetmezse seri 0 olur, korumalar yakılmaz', () => {
      const result = settleStreak(state({ freezes: 1 }), '2026-09-23');
      expect(result.state).toMatchObject({ current: 0, freezes: 1 });
      expect(result.streakLost).toBe(true);
      // Aynı gün ikinci açılış kırılmayı tekrar raporlamaz.
      expect(settleStreak(result.state, '2026-09-23').streakLost).toBe(false);
    });

    it('korumayla kapatılan gün ertesi açılışta yeniden harcanmaz', () => {
      const first = settleStreak(state({ freezes: 2 }), '2026-09-22'); // 21 kaçtı
      expect(first.state.freezes).toBe(1);
      expect(settleStreak(first.state, '2026-09-22').state).toBe(first.state);
    });
  });

  describe('hafta şeridi', () => {
    it('pazartesiden başlar, bugün bekliyor, gelecek boş', () => {
      // 2026-09-30 çarşamba
      const week = buildStreakWeek('2026-09-30', { '2026-09-28': 'active', '2026-09-29': 'frozen' });
      expect(week.map((day) => day.key)).toEqual([
        '2026-09-28',
        '2026-09-29',
        '2026-09-30',
        '2026-10-01',
        '2026-10-02',
        '2026-10-03',
        '2026-10-04',
      ]);
      expect(week.map((day) => day.state)).toEqual(['active', 'frozen', 'today', 'future', 'future', 'future', 'future']);
    });

    it('pazar günü haftanın son günüdür', () => {
      const week = buildStreakWeek('2026-10-04', { '2026-10-04': 'active' });
      expect(week[0].key).toBe('2026-09-28');
      expect(week[6]).toMatchObject({ key: '2026-10-04', state: 'active' });
      expect(week[5].state).toBe('missed');
    });
  });

  it('kilometre taşları', () => {
    expect(nextStreakMilestone(0)).toBe(3);
    expect(nextStreakMilestone(7)).toBe(14);
    expect(nextStreakMilestone(365)).toBe(400);
  });

  describe('tarih anahtarları', () => {
    it('yerel tarihi kullanır (UTC değil)', () => {
      // 00:30 yerel saat — UTC+3'te toISOString bir önceki günü verirdi.
      expect(toLocalDateKey(new Date(2026, 8, 29, 0, 30))).toBe('2026-09-29');
    });

    it('ay ve yıl sınırlarını doğru geçer', () => {
      expect(addDaysToKey('2026-02-28', 1)).toBe('2026-03-01');
      expect(addDaysToKey('2026-12-31', 1)).toBe('2027-01-01');
      expect(addDaysToKey('2026-03-01', -1)).toBe('2026-02-28');
      expect(daysBetweenKeys('2026-10-24', '2026-10-26')).toBe(2);
    });
  });
});
