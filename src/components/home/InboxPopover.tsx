import { Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { clockTime, isSameDay, type InboxItem, type InboxKind, type InboxTarget } from '@utils/inbox';
import type { Colors } from '@design/colors';

/** Zilin pencere koordinatları (measureInWindow): balon bunun altında açılır. */
export interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface InboxPopoverProps {
  anchor: AnchorRect | null;
  items: InboxItem[];
  reminderEnabled: boolean;
  /** Açılış anı: saat etiketi buna göre (render'da saat okunmaz). */
  openedAt: Date;
  onClose: () => void;
  onOpenTarget: (target: InboxTarget) => void;
}

const KIND_ICON: Record<InboxKind, keyof typeof Ionicons.glyphMap> = {
  reminder: 'notifications-outline',
  achievement: 'trophy-outline',
  review: 'repeat',
  streak: 'flame-outline',
  goal: 'flag-outline',
  weekly: 'calendar-outline',
};

function kindColor(colors: Colors, kind: InboxKind): string {
  if (kind === 'achievement' || kind === 'streak') return colors.brand.secondary;
  if (kind === 'weekly') return colors.accent.slateBlue;
  if (kind === 'goal') return colors.feedback.success;
  return colors.brand.primary;
}

const ARROW = 14;
const MAX_WIDTH = 340;

/**
 * Zilin altında açılan küçük bildirim balonu (25 Kasım). İlk sürüm alt sayfaydı
 * (yeni bir sayfa gibi açılıyordu); sahip balonun mevcut sayfanın üstünde
 * kalmasını istedi. Dışına dokununca kapanır; satıra basınca ilgili ekran açılır.
 */
export function InboxPopover({ anchor, items, reminderEnabled, openedAt, onClose, onOpenTarget }: InboxPopoverProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { t } = useLocale();
  const copy = t.inbox;
  if (!anchor) return null;

  const right = Math.max(spacing.md, screenWidth - (anchor.x + anchor.width));
  const width = Math.min(MAX_WIDTH, screenWidth - spacing.md * 2);
  const top = anchor.y + anchor.height + ARROW / 2 + spacing.xs;
  // Ok zilin ortasını göstersin: balonun sağ kenarından zilin merkezine uzaklık.
  const arrowRight = screenWidth - right - (anchor.x + anchor.width / 2) - ARROW / 2;

  const timeLabel = (item: InboxItem): string | undefined => {
    if (!isSameDay(item.date, openedAt)) {
      return t.format.relativeDay(Math.max(1, Math.round((openedAt.getTime() - item.date.getTime()) / 86_400_000)));
    }
    return item.date.getHours() === 0 && item.date.getMinutes() === 0 ? undefined : clockTime(item.date);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={copy.close} />
      <View style={[styles.bubble, { top, right, width, maxHeight: screenHeight * 0.6 }]} accessibilityViewIsModal>
        <View style={[styles.arrow, { right: arrowRight }]} />
        <Text style={styles.title} accessibilityRole="header">
          {copy.title}
        </Text>
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {items.length === 0 ? <Text style={styles.empty}>{copy.empty}</Text> : null}
          {items.map((item) => {
            const color = kindColor(colors, item.kind);
            const time = timeLabel(item);
            return (
              <Pressable
                key={item.id}
                onPress={item.target ? () => onOpenTarget(item.target as InboxTarget) : undefined}
                style={({ pressed }) => [styles.row, pressed && item.target ? styles.rowPressed : null]}
                accessibilityRole={item.target ? 'button' : 'text'}
                accessibilityLabel={[item.title, item.body, time].filter(Boolean).join('. ')}
              >
                <View style={[styles.badge, { backgroundColor: `${color}26` }]}>
                  <Ionicons name={KIND_ICON[item.kind]} size={18} color={color} />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowBody}>{item.body}</Text>
                </View>
                {time ? <Text style={styles.time}>{time}</Text> : null}
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable
          onPress={() => onOpenTarget('reminderSettings')}
          style={({ pressed }) => [styles.footer, pressed && styles.rowPressed]}
          accessibilityRole="button"
        >
          <Ionicons name={reminderEnabled ? 'alarm-outline' : 'notifications-off-outline'} size={18} color={colors.brand.primary} />
          <Text style={styles.footerText}>{reminderEnabled ? copy.reminderSettings : copy.reminderOffTitle}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.placeholder} />
        </Pressable>
      </View>
    </Modal>
  );
}

function createStyles(colors: Colors) {
  return {
    backdrop: { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 },
    bubble: {
      position: 'absolute' as const,
      backgroundColor: colors.background.surface,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.border.default,
      paddingTop: spacing.md,
    },
    // Zili gösteren ok: balonla aynı zemin ve çerçeve, 45° döndürülmüş kare; üst yarısı görünür.
    arrow: {
      position: 'absolute' as const,
      top: -ARROW / 2,
      width: ARROW,
      height: ARROW,
      backgroundColor: colors.background.surface,
      borderLeftWidth: 1,
      borderTopWidth: 1,
      borderColor: colors.border.default,
      transform: [{ rotate: '45deg' }],
    },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary, paddingHorizontal: spacing.md, marginBottom: spacing.xs },
    list: { flexGrow: 0 },
    listContent: { paddingHorizontal: spacing.xs },
    empty: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary, padding: spacing.sm },
    row: { flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, minHeight: 44 },
    rowPressed: { backgroundColor: colors.background.secondary },
    badge: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center' as const, justifyContent: 'center' as const },
    rowText: { flexShrink: 1, flexGrow: 1, gap: 2 },
    rowTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.primary },
    rowBody: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, lineHeight: 17, color: colors.text.secondary },
    time: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.text.placeholder, fontVariant: ['tabular-nums' as const] },
    footer: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      minHeight: 48,
      paddingHorizontal: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
      marginTop: spacing.xs,
      borderBottomLeftRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
    },
    footerText: { flexGrow: 1, fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.primary },
  };
}
