/**
 * Hero kartında ünite harfinin arkasındaki simge yapı siluetleri (25 Kasım,
 * sahibin isteği: "Yugoslavya için önemli görseller"). Elle çizilmiş düz
 * siluetler, tek renk; gölge, degrade, parlama yok. Ünite sırasına göre döner.
 * viewBox 200×200, yapı tabana oturur.
 */
const LANDMARKS = [
  {
    // Hram Svetog Save, Beograd: merkez kubbe, fener, haç, yan yarım kubbeler, köşe kuleleri.
    name: 'Hram Svetog Save',
    path:
      'M14 200 V140 Q14 128 22 128 Q30 128 30 140 V132 Q30 108 50 108 Q70 108 70 132 V96 Q70 50 100 44 Q130 50 130 96 V132 Q130 108 150 108 Q170 108 170 132 V140 Q170 128 178 128 Q186 128 186 140 V200 Z ' +
      'M93 45 V30 H107 V45 Z M98.5 31 V8 H101.5 V31 Z M91 15 H109 V18.5 H91 Z',
  },
  {
    // Zapadna kapija Beograda (Geneks kula): iki kule, tepede köprü, döner restoran.
    name: 'Zapadna kapija Beograda',
    path:
      'M34 200 V40 H74 V200 Z M120 200 V60 H156 V200 Z M74 46 H120 V66 H74 Z ' +
      'M126 60 V44 Q126 34 138 34 Q150 34 150 44 V60 Z M52 40 V18 H56 V40 Z',
  },
  {
    // Avalski toranj: üç ayaklı taban, ince gövde, seyir katı, anten.
    name: 'Avalski toranj',
    path:
      'M70 200 L90 160 H110 L130 200 H118 L104 172 H96 L82 200 Z M92 162 L96 64 H104 L108 162 Z ' +
      'M84 66 H116 V52 Q116 46 110 46 H90 Q84 46 84 52 Z M98.5 46 V4 H101.5 V46 Z',
  },
] as const;

export function landmarkFor(index: number): (typeof LANDMARKS)[number] {
  const safe = Number.isFinite(index) && index >= 0 ? Math.floor(index) : 0;
  return LANDMARKS[safe % LANDMARKS.length];
}
