import { useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { tapFeedback } from '@services/haptics';
import type { Colors } from '@design/colors';
import type { AnchorRect } from '@components/home/InboxPopover';

interface HomeHeaderProps {
  date: string;
  greeting: string;
  /** Okunmamış bildirim sayısı: >0 ise zilin üstünde nokta. */
  unread: number;
  /** Zilin pencere konumu verilir: balon onun altında açılır. */
  onOpenInbox: (anchor: AnchorRect) => void;
}

/**
 * Ana Sayfa'nın en üst satırı, hero kartının dışında düz zeminde: tarih + Sırpça selam,
 * sağda zil. Ünite harfi karosu sahibin isteğiyle kalktı. Zil bildirim kutusunu
 * açar (InboxPopover, zilin altında küçük balon); 25 Kasım'a kadar doğrudan Ayarlar > Hatırlatıcı'ya gidiyordu,
 * sahip her şeyin bildiriminin tek kutuda toplanmasını istedi.
 */
export function HomeHeader({ date, greeting, unread, onOpenInbox }: HomeHeaderProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useLocale();
  const bellRef = useRef<View>(null);

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.date} numberOfLines={1}>
          {date}
        </Text>
        {/* Selam Sırpça (utils/greeting), Kiril tercihinde Kiril: ScriptText Bulgar biçimli д'yi önler. */}
        <ScriptText style={styles.greeting} numberOfLines={1} accessibilityRole="header">
          {greeting}
        </ScriptText>
      </View>
      <Pressable
        ref={bellRef}
        onPress={() => {
          tapFeedback();
          bellRef.current?.measureInWindow((x, y, width, height) => onOpenInbox({ x, y, width, height }));
        }}
        style={({ pressed }) => [styles.bell, pressed && styles.bellPressed]}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t.inbox.bellA11y(unread)}
      >
        <Ionicons name="notifications-outline" size={22} color={colors.text.primary} />
        {unread > 0 ? <View style={styles.dot} /> : null}
      </Pressable>
    </View>
  );
}

const BELL = 48;

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    text: { flexShrink: 1, flexGrow: 1, gap: 2 },
    date: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    greeting: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, lineHeight: lineHeight.heading2, color: colors.text.primary },
    bell: {
      width: BELL,
      height: BELL,
      borderRadius: BELL / 2,
      borderWidth: 1,
      borderColor: colors.border.subtle,
      backgroundColor: colors.background.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    bellPressed: { opacity: 0.7 },
    // Okunmamış noktası: zilin sağ üstünde, zemin rengiyle çerçeveli (zilin çizgisinden ayrılsın).
    dot: {
      position: 'absolute' as const,
      top: 10,
      right: 11,
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.brand.primary,
      borderWidth: 2,
      borderColor: colors.background.surface,
    },
  };
}
