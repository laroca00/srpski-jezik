import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from '@components/common/GlassSurface';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { Label } from '@components/common/Label';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, minTouchSize, hitSlop, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { clockTime, isSameDay, type InboxItem, type InboxKind, type InboxTarget } from '@utils/inbox';
import type { Colors } from '@design/colors';

interface InboxSheetProps {
  visible: boolean;
  items: InboxItem[];
  reminderEnabled: boolean;
  /** Açılış anı: "bugün / daha önce" ayrımı ve saat etiketi buna göre (render'da saat okunmaz). */
  openedAt: Date;
  onClose: () => void;
  onOpenTarget: (target: InboxTarget) => void;
}

const BAR_HEIGHT = 64;

const KIND_ICON: Record<InboxKind, keyof typeof Ionicons.glyphMap> = {
  reminder: 'notifications-outline',
  achievement: 'trophy-outline',
  review: 'repeat',
  streak: 'flame-outline',
  goal: 'flag-outline',
  weekly: 'calendar-outline',
};

function kindColor(colors: Colors, kind: InboxKind): string {
  switch (kind) {
    case 'achievement':
    case 'streak':
      return colors.brand.secondary;
    case 'weekly':
      return colors.accent.slateBlue;
    case 'goal':
      return colors.feedback.success;
    default:
      return colors.brand.primary;
  }
}

/**
 * Zilin açtığı bildirim kutusu (25 Kasım). Alt sayfa (HIG sheets: iOS'ta sayfa
 * sheet'i, aşağı çekince kapanır; Android'de tam ekran), başlık çubuğu cam.
 * İki grup: bugün ve daha önce. Satıra basınca ilgili ekran açılır ve kutu
 * kapanır. En altta hatırlatıcı ayarına giden satır: zil eskiden doğrudan oraya
 * gidiyordu, artık ayar buradan bir dokunuş uzakta.
 */
export function InboxSheet({ visible, items, reminderEnabled, openedAt, onClose, onOpenTarget }: InboxSheetProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const copy = t.inbox;
  const topInset = Platform.OS === 'ios' ? 0 : insets.top;
  const today = items.filter((item) => isSameDay(item.date, openedAt));
  const earlier = items.filter((item) => !isSameDay(item.date, openedAt));

  const timeLabel = (item: InboxItem): string | undefined => {
    if (!isSameDay(item.date, openedAt)) {
      const days = Math.round((openedAt.getTime() - item.date.getTime()) / 86_400_000);
      return t.format.relativeDay(Math.max(days, 1));
    }
    // Gün başına tarihlenen durum satırlarında (tekrar, seri, hedef) saat anlamsız.
    return item.date.getHours() === 0 && item.date.getMinutes() === 0 ? undefined : clockTime(item.date);
  };

  const renderGroup = (title: string, group: InboxItem[]) =>
    group.length === 0 ? null : (
      <View style={styles.group}>
        <Label style={styles.groupTitle}>{title}</Label>
        <ListGroup>
          {group.map((item) => {
            const time = timeLabel(item);
            return (
              <ListRow
                key={item.id}
                icon={KIND_ICON[item.kind]}
                badgeColor={kindColor(colors, item.kind)}
                title={item.title}
                meta={item.body}
                trailing={time ? <Text style={styles.time}>{time}</Text> : undefined}
                showChevron={item.target !== undefined}
                onPress={item.target ? () => onOpenTarget(item.target as InboxTarget) : undefined}
              />
            );
          })}
        </ListGroup>
      </View>
    );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={[styles.content, { paddingTop: topInset + BAR_HEIGHT + spacing.md, paddingBottom: insets.bottom + spacing.xl }]}>
          {items.length === 0 ? <Text style={styles.empty}>{copy.empty}</Text> : null}
          {renderGroup(copy.today, today)}
          {renderGroup(copy.earlier, earlier)}
          <ListGroup>
            <ListRow
              icon={reminderEnabled ? 'alarm-outline' : 'notifications-off-outline'}
              title={reminderEnabled ? copy.reminderSettings : copy.reminderOffTitle}
              meta={reminderEnabled ? undefined : copy.reminderOffBody}
              onPress={() => onOpenTarget('reminderSettings')}
            />
          </ListGroup>
        </ScrollView>

        <View style={[styles.bar, { paddingTop: topInset }]}>
          <GlassSurface />
          <View style={styles.grabber} />
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
              {copy.title}
            </Text>
            <Pressable onPress={onClose} hitSlop={hitSlop} style={styles.close} accessibilityRole="button" accessibilityLabel={copy.close}>
              <Ionicons name="close" size={24} color={colors.text.secondary} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    bar: { position: 'absolute' as const, top: 0, left: 0, right: 0, borderBottomWidth: 1, borderBottomColor: colors.glass.border },
    grabber: {
      alignSelf: 'center' as const,
      width: 36,
      height: 5,
      borderRadius: radius.full,
      backgroundColor: colors.border.strong,
      marginTop: spacing.sm,
    },
    titleRow: {
      height: BAR_HEIGHT - spacing.sm - 5,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingLeft: spacing.lg,
      paddingRight: spacing.md,
    },
    title: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    close: { width: minTouchSize, height: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    content: { paddingHorizontal: spacing.lg, gap: spacing.lg },
    group: { gap: spacing.sm },
    groupTitle: { paddingHorizontal: spacing.xs },
    time: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
    empty: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary, paddingHorizontal: spacing.xs },
  };
}
