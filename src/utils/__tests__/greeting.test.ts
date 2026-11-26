import { serbianGreeting } from '../greeting';

// Saat → selam tablosu dil bilgisinden yazıldı, kuraldan türetilmedi.
const TABLE: [number, string][] = [
  [0, 'Dobro veče'],
  [4, 'Dobro veče'],
  [5, 'Dobro jutro'],
  [9, 'Dobro jutro'],
  [10, 'Dobar dan'],
  [14, 'Dobar dan'],
  [17, 'Dobar dan'],
  [18, 'Dobro veče'],
  [23, 'Dobro veče'],
];

describe('serbianGreeting', () => {
  it.each(TABLE)('%i:00 → %s', (hour, expected) => {
    expect(serbianGreeting(hour)).toBe(expected);
  });

  it('gece hiçbir saatte veda sözü (Laku noć) vermez', () => {
    for (let hour = 0; hour < 24; hour++) expect(serbianGreeting(hour)).not.toBe('Laku noć');
  });
});
