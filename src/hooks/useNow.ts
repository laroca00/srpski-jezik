import { useEffect, useState } from 'react';

/**
 * Belirli aralıklarla güncellenen "şimdi" — geri sayım etiketleri için.
 * Render sırasında Date.now() çağırmak saf olmayan bir render demek
 * (React Compiler kuralı); zaman state olarak tutulur.
 */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
