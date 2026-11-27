import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import type { View } from 'react-native';
import { useSharedValue, withTiming, Easing, useReducedMotion, type SharedValue } from 'react-native-reanimated';

/**
 * Sekme çubuğunun kaydırmayla küçülmesi (Instagram / iOS 26 "minimize on
 * scroll"). Tek bir paylaşılan değer: 0 = tam çubuk, 1 = küçük kapsül.
 * Ekranlar `TabScrollView` ile bunu sürer, `TabBar` okur; React state'i yok,
 * her şey UI thread'de.
 */
interface TabBarScrollValue {
  collapse: SharedValue<number>;
  /**
   * `collapse`'ın gittiği yer (0/1). Animasyon sürerken `collapse` ara
   * değerdedir; hedef ayrı tutulmazsa her kaydırma olayı animasyonu baştan başlatır.
   */
  target: SharedValue<number>;
  /** Android'de gerçek bulanıklık için her sekmenin içerik kabı (BlurTargetView). */
  blurTargets: RefObject<View | null>[];
}

const TabBarScrollContext = createContext<TabBarScrollValue | null>(null);

export const TAB_COUNT = 4;

export function TabBarScrollProvider({ children }: { children: ReactNode }) {
  const collapse = useSharedValue(0);
  const target = useSharedValue(0);
  const r0 = useRef<View | null>(null);
  const r1 = useRef<View | null>(null);
  const r2 = useRef<View | null>(null);
  const r3 = useRef<View | null>(null);
  const value = useMemo(() => ({ collapse, target, blurTargets: [r0, r1, r2, r3] }), [collapse, target]);
  return <TabBarScrollContext.Provider value={value}>{children}</TabBarScrollContext.Provider>;
}

export function useTabBarScroll(): TabBarScrollValue {
  const value = useContext(TabBarScrollContext);
  if (!value) throw new Error('useTabBarScroll, TabBarScrollProvider dışında kullanıldı');
  return value;
}

/** Küçülme/büyüme geçişi: çubuk ekranda kalan bir öğe, ease-out ve kısa. */
export const COLLAPSE_TIMING = { duration: 260, easing: Easing.bezier(0.23, 1, 0.32, 1) };

/** Bu kadar aşağı inmeden küçülmez (sayfanın tepesinde çubuk hep tam). */
const TOP_ZONE = 48;
/** Parmağın küçük titremesi yön değişimi sayılmasın. */
const DIRECTION_SLOP = 6;

/**
 * Kaydırma olaylarından küçülme değerini süren worklet'i döndürür. Aşağı
 * kaydırınca küçülür, yukarı kaydırınca ya da tepeye dönünce büyür.
 * "Hareketi azalt" açıksa çubuk hiç küçülmez.
 */
export function useCollapseOnScroll() {
  const { collapse, target } = useTabBarScroll();
  const reduceMotion = useReducedMotion();
  const lastY = useSharedValue(0);

  return (y: number) => {
    'worklet';
    if (reduceMotion) return;
    const dy = y - lastY.get();
    if (Math.abs(dy) < DIRECTION_SLOP) return;
    lastY.set(y);
    const next = y > TOP_ZONE && dy > 0 ? 1 : 0;
    if (target.get() === next) return;
    target.set(next);
    collapse.set(withTiming(next, COLLAPSE_TIMING));
  };
}
