import { toUpper } from '@utils/localize';

describe('dile duyarlı büyük harf', () => {
  it('Türkçede noktalı i büyük İ olur, noktasız ı büyük I olur', () => {
    expect(toUpper('Gizlilik ve yasal', 'tr')).toBe('GİZLİLİK VE YASAL');
    expect(toUpper('Profil', 'tr')).toBe('PROFİL');
    expect(toUpper('Günlük hatırlatma', 'tr')).toBe('GÜNLÜK HATIRLATMA');
  });

  it('İngilizcede i büyük I olur (Türkçe telefonda da)', () => {
    expect(toUpper('Settings', 'en')).toBe('SETTINGS');
    expect(toUpper('Privacy & legal', 'en')).toBe('PRIVACY & LEGAL');
  });
});
