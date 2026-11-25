/**
 * Ana Sayfa hero kartının organik şekli (25 Kasım, sahibin referans görseli):
 * sol üst yuvarlak köşe, üst kenar sağa doğru yumuşak bir tepeyle yükselir (simge
 * yapı ve ünite harfi bu tepede durur), sağ alt geniş bir kavisle kapanır.
 * Saf geometri: ölçü onLayout'tan gelir, çıktı SVG path verisi.
 */
export const HERO_HILL = 40;
const CORNER = 28;
const SWEEP = 72;

export function heroShapePath(width: number, height: number, inset = 0.5): string {
  if (!(width > 0) || !(height > 0)) return '';
  const left = inset;
  const top = inset;
  const right = width - inset;
  const bottom = height - inset;
  const w = right - left;
  const hill = Math.min(HERO_HILL, Math.max(height - CORNER * 2 - SWEEP, 0));
  const r = Math.min(CORNER, w / 4, (bottom - top - hill) / 2);
  const sweep = Math.min(SWEEP, (bottom - top - hill) / 2, w / 3);
  const n = (value: number) => Math.round(value * 10) / 10;

  const riseStart = left + w * 0.46;
  const riseEnd = left + w * 0.74;
  const riseMid = (riseStart + riseEnd) / 2;

  return [
    `M ${n(left)} ${n(top + hill + r)}`,
    `Q ${n(left)} ${n(top + hill)} ${n(left + r)} ${n(top + hill)}`,
    `L ${n(riseStart)} ${n(top + hill)}`,
    `C ${n(riseMid)} ${n(top + hill)} ${n(riseMid)} ${n(top)} ${n(riseEnd)} ${n(top)}`,
    `L ${n(right - r)} ${n(top)}`,
    `Q ${n(right)} ${n(top)} ${n(right)} ${n(top + r)}`,
    `L ${n(right)} ${n(bottom - sweep)}`,
    `C ${n(right)} ${n(bottom - sweep * 0.35)} ${n(right - sweep * 0.6)} ${n(bottom)} ${n(right - sweep * 1.6)} ${n(bottom)}`,
    `L ${n(left + r)} ${n(bottom)}`,
    `Q ${n(left)} ${n(bottom)} ${n(left)} ${n(bottom - r)}`,
    'Z',
  ].join(' ');
}
