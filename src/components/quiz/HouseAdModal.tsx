import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@components/common/Button';
import { SerbianText } from '@components/SerbianText';
import { ScriptText } from '@components/common/ScriptText';
import { Label } from '@components/common/Label';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, minTouchSize } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useNow } from '@hooks/useNow';
import { HOUSE_AD_SECONDS } from '@/config/ads';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { exampleTranslationOf } from '@utils/localize';
import { formatSeconds, houseAdRemaining, houseAdSlideIndex } from '@utils/houseAd';
import type { Colors } from '@design/colors';

interface HouseAdModalProps {
  visible: boolean;
  /** Süre dolup "+1 can al"a basıldı. */
  onComplete: () => void;
  /** Süre dolmadan kapatıldı: can yok. */
  onCancel: () => void;
}

const SLIDE_COUNT = 8;

/**
 * AdMob'un olmadığı sürümde (Expo Go, iPhone) ödüllü reklamın yerine geçen
 * kendi sayfamız: 2 dakikalık geri sayım, bu sürede örnek cümleler döner.
 * Mağaza sürümünde aynı düğme gerçek reklamı açar (rewardedAdService).
 */
export function HouseAdModal({ visible, onComplete, onCancel }: HouseAdModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel} statusBarTranslucent>
      {visible && <HouseAdBody onComplete={onComplete} onCancel={onCancel} />}
    </Modal>
  );
}

/** Ayrı bileşen: her açılışta sayaç ve cümleler sıfırdan başlasın (state mount'ta kurulur). */
function HouseAdBody({ onComplete, onCancel }: Omit<HouseAdModalProps, 'visible'>) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = t.outOfHearts.houseAd;
  const [startedAt] = useState(() => Date.now());
  const [slides] = useState(() =>
    [...INITIAL_VOCABULARY]
      .filter((word) => word.exampleSerbianFull)
      .sort(() => Math.random() - 0.5)
      .slice(0, SLIDE_COUNT),
  );
  const now = useNow(1_000);
  const remaining = houseAdRemaining(startedAt, now, HOUSE_AD_SECONDS);
  const done = remaining === 0;
  const slide = slides[houseAdSlideIndex(startedAt, now, slides.length)];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Label style={styles.label}>{copy.label}</Label>
        <Text style={styles.timer} accessibilityLiveRegion="polite">
          {done ? '' : copy.remaining(formatSeconds(remaining))}
        </Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{copy.title}</Text>
        {slide && (
          <View style={styles.slide} key={slide.id}>
            <SerbianText style={styles.sentence}>{slide.exampleSerbianFull}</SerbianText>
            <ScriptText style={styles.translation}>{exampleTranslationOf(slide, language)}</ScriptText>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {done ? (
          <Button label={copy.claim} onPress={onComplete} />
        ) : (
          <>
            <Text style={styles.warning}>{copy.leaveEarly}</Text>
            <Pressable style={styles.close} onPress={onCancel} accessibilityRole="button">
              <Text style={styles.closeText}>{copy.close}</Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary, padding: spacing.lg },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    label: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    timer: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
    body: { flex: 1, justifyContent: 'center' as const, gap: spacing.xl },
    title: { fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.secondary },
    slide: { gap: spacing.md },
    sentence: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    translation: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
    actions: { gap: spacing.sm },
    warning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, textAlign: 'center' as const },
    close: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    closeText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
