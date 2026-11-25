import { lessonPathWindow } from '@utils/lessonPath';

describe('lessonPathWindow', () => {
  it('az dersli ünitede hepsi görünür, kesilme yok', () => {
    expect(lessonPathWindow(4, 0)).toEqual({ start: 0, end: 4, clippedStart: false, clippedEnd: false });
    expect(lessonPathWindow(5, 4)).toEqual({ start: 0, end: 5, clippedStart: false, clippedEnd: false });
  });

  it('çok dersli ünitede sıradaki ders ortada', () => {
    // 10 ders, 6. ders (indeks 5) sırada: 3..7 görünür.
    expect(lessonPathWindow(10, 5)).toEqual({ start: 3, end: 8, clippedStart: true, clippedEnd: true });
  });

  it('başta ve sonda pencere kenara yaslanır', () => {
    expect(lessonPathWindow(10, 0)).toEqual({ start: 0, end: 5, clippedStart: false, clippedEnd: true });
    expect(lessonPathWindow(10, 1)).toEqual({ start: 0, end: 5, clippedStart: false, clippedEnd: true });
    expect(lessonPathWindow(10, 9)).toEqual({ start: 5, end: 10, clippedStart: true, clippedEnd: false });
    expect(lessonPathWindow(10, 8)).toEqual({ start: 5, end: 10, clippedStart: true, clippedEnd: false });
  });

  it('sıradaki ders her zaman pencerenin içinde', () => {
    for (let total = 1; total <= 14; total++) {
      for (let current = 0; current < total; current++) {
        const { start, end } = lessonPathWindow(total, current);
        expect([total, current, start <= current && current < end, end - start]).toEqual([total, current, true, Math.min(total, 5)]);
      }
    }
  });

  it('geçersiz girdide boş ya da sınırlanmış pencere', () => {
    expect(lessonPathWindow(0, 0)).toEqual({ start: 0, end: 0, clippedStart: false, clippedEnd: false });
    expect(lessonPathWindow(10, -3).start).toBe(0);
    expect(lessonPathWindow(10, 99).end).toBe(10);
  });
});
