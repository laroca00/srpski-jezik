import { Easing, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

/**
 * Süreler (ms). `interaction` mikro-etkileşimler (press, toggle) için,
 * `transition` ekran/kart geçişleri için, `rotation` sürekli dönen elemanlar
 * (LoadingSpinner) için kullanılır.
 */
export const duration = {
  interaction: 300,
  transition: 500,
  rotation: 1000,
} as const;

/**
 * cubic-bezier(0.4, 0, 0.2, 1) — Material "standard" easing. Reanimated'ın
 * Easing.bezier'i ile birebir eşleşir.
 */
export const easing = {
  standard: Easing.bezier(0.4, 0, 0.2, 1),
  linear: Easing.linear,
} as const;

/**
 * Reanimated `withTiming` için hazır config'ler.
 */
export const timingConfig = {
  interaction: { duration: duration.interaction, easing: easing.standard } satisfies WithTimingConfig,
  transition: { duration: duration.transition, easing: easing.standard } satisfies WithTimingConfig,
  rotation: { duration: duration.rotation, easing: easing.linear } satisfies WithTimingConfig,
} as const;

/**
 * Spec'te verilen { tension: 300, friction: 25 } klasik `Animated.spring`
 * (react-native core) konfigürasyonudur. Reanimated'ın `withSpring`'i
 * damping/stiffness/mass kullanır — aşağıdaki değer görsel olarak eşdeğer
 * bir spring üretir (kritik-altı, hafif overshoot).
 */
export const legacySpringConfig = {
  tension: 300,
  friction: 25,
} as const;

export const springConfig: WithSpringConfig = {
  stiffness: 300,
  damping: 25,
  mass: 1,
};

/**
 * Hazır etkileşim presetleri — Button/Card gibi bileşenlerde doğrudan tüketilir.
 */
export const pressAnimation = {
  scaleTo: 0.98,
  config: springConfig,
} as const;

export const fadeInAnimation = {
  from: { opacity: 0 },
  to: { opacity: 1 },
  config: timingConfig.transition,
} as const;

export const slideUpAnimation = {
  from: { opacity: 0, translateY: 16 },
  to: { opacity: 1, translateY: 0 },
  config: timingConfig.transition,
} as const;
