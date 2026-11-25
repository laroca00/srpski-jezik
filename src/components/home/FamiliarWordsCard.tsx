import { useEffect, useState } from 'react';
import { CardMark, CardTitle } from '@components/common/CardIcon';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@components/common/Card';
import { Label } from '@components/common/Label';
import { Button } from '@components/common/Button';
import { TURKISMS } from '@data/turkismsData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { getSetting, saveSetting } from '@services/settingsService';
import type { Colors } from '@design/colors';

const KEY_DISMISSED = 'home.familiarDismissed';
/** Kartta gösterilen örnekler: Türk öğrencinin hemen tanıyacağı gündelik kelimeler. */
const SAMPLE_IDS = ['home_01', 'clothes_01', 'clothes_02', 'food_01'];
const SAMPLES = TURKISMS.flatMap((section) => section.words).filter((word) => SAMPLE_IDS.includes(word.id));
const TOTAL = TURKISMS.reduce((sum, section) => sum + section.words.length, 0);

/**
 * Yeni öğrenciye "bunları zaten biliyorsun": Türkçeden geçen kelimelerden dört örnek ve
 * Tanıdık kelimeler ekranına giden düğme. Kapatılınca bir daha çıkmaz (settings).
 * Yalnızca Türkçe arayüzde gösterilir: İngilizce konuşan için "zaten biliyorsun" doğru değil.
 */
export function FamiliarWordsCard({ onOpen }: { onOpen: () => void }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    getSetting(KEY_DISMISSED)
      .then((value) => {
        if (active) setVisible(value !== 'true');
      })
      .catch((error) => console.warn('[FamiliarWordsCard] okunamadı:', error));
    return () => {
      active = false;
    };
  }, []);

  if (!visible || language !== 'tr') return null;

  const dismiss = () => {
    setVisible(false);
    saveSetting(KEY_DISMISSED, 'true').catch((error) => console.warn('[FamiliarWordsCard] kaydedilemedi:', error));
  };

  return (
    <Card style={styles.card}>
      <CardMark icon="lightbulb-on-outline" />
      <View style={styles.header}>
        <CardTitle icon="lightbulb-on-outline">
          <Label>{t.familiarCard.label}</Label>
        </CardTitle>
        <Pressable onPress={dismiss} hitSlop={8} style={styles.close} accessibilityRole="button" accessibilityLabel={t.familiarCard.dismiss}>
          <Ionicons name="close" size={20} color={colors.text.secondary} />
        </Pressable>
      </View>
      <Text style={styles.title}>{t.familiarCard.title(TOTAL)}</Text>
      <View style={styles.chips}>
        {SAMPLES.map((word) => (
          <View key={word.id} style={styles.chip}>
            <Text style={styles.chipSerbian}>{word.serbian}</Text>
            <Text style={styles.chipOrigin}>← {word.origin}</Text>
          </View>
        ))}
      </View>
      <Button label={t.familiarCard.open} variant="outlined" onPress={onOpen} />
    </Card>
  );
}

function createStyles(colors: Colors) {
  return {
    card: { gap: spacing.md, overflow: 'hidden' as const },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    close: { width: minTouchSize, height: minTouchSize, alignItems: 'flex-end' as const, justifyContent: 'center' as const, marginVertical: -spacing.sm },
    title: { fontFamily: fontFamily.display, fontSize: fontSize.heading2, lineHeight: lineHeight.heading2, color: colors.text.primary },
    chips: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    chip: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border.default,
      borderRadius: radius.md,
      paddingHorizontal: spacing.sm,
      paddingVertical: 6,
    },
    chipSerbian: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.primary },
    chipOrigin: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
