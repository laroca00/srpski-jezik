import { formatSharePercentage } from '@utils/formatters';
import { getMessages } from '@/i18n';

describe('formatSharePercentage', () => {
  const tr = getMessages('tr');
  const en = getMessages('en');

  it('sıfır olmayan ama %1 altına yuvarlanan pay "<%1" yazılır', () => {
    expect(formatSharePercentage(tr, 4, 0)).toBe('<%1');
    expect(formatSharePercentage(en, 4, 0)).toBe('<1%');
  });

  it('boş pay ve normal pay olduğu gibi yazılır', () => {
    expect(formatSharePercentage(tr, 0, 0)).toBe('%0');
    expect(formatSharePercentage(tr, 7, 1)).toBe('%1');
    expect(formatSharePercentage(en, 971, 99)).toBe('99%');
  });
});
