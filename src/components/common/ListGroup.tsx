import { Fragment, type ReactNode } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

/**
 * Dersler (UnitsScreen) ekranında oturan görsel dil, tek yerde.
 *
 * Bu bileşenler var olmadan önce her liste ekranı kendi kart/satır düzenini
 * yeniden yazıyordu ve ekranlar birbirinden görsel olarak ayrışmıştı: kimi
 * ayrı ayrı kenarlıklı kartlar, kimi gruplanmış liste kullanıyordu. Yeni bir
 * liste ekranı eklenirken bunlar kullanılmalı, düzen yeniden yazılmamalı.
 */

// ---------------------------------------------------------------------------

interface SectionHeaderProps {
  /** Ionicons adı. */
  icon: keyof typeof Ionicons.glyphMap;
  /** İkon kutusunun dolgu rengi — kategori/ünite rengi ya da tema vurgusu. */
  iconColor: string;
  title: string;
  subtitle?: string;
  /** Sağda gösterilen küçük sayaç ("2/4", "25"). */
  trailingLabel?: string;
  /** 0-1 arası; verilirse başlığın altında ince ilerleme çubuğu çizilir. */
  progress?: number;
  /** İlerleme çubuğunun rengi; verilmezse `iconColor`. */
  progressColor?: string;
}

export function SectionHeader({
  icon,
  iconColor,
  title,
  subtitle,
  trailingLabel,
  progress,
  progressColor,
}: SectionHeaderProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();

  return (
    <View style={styles.headerBlock}>
      <View style={styles.headerRow}>
        <View style={[styles.headerIcon, { backgroundColor: iconColor }]}>
          <Ionicons name={icon} size={18} color={colors.text.onAccent} />
        </View>
        <View style={styles.headerTextBlock}>
          <Text style={styles.headerTitle}>{title}</Text>
          {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
        </View>
        {trailingLabel ? <Text style={styles.headerTrailing}>{trailingLabel}</Text> : null}
      </View>

      {progress !== undefined && (
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%`, backgroundColor: progressColor ?? iconColor },
            ]}
          />
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------

/** Satırları tek bir yüzeyde toplayan kap; aralarına ince ayırıcı koyar. */
export function ListGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const styles = useThemedStyles(createStyles);
  const items = Array.isArray(children) ? children.filter(Boolean) : [children];

  return (
    <View style={[styles.group, style]}>
      {items.map((child, index) => (
        <Fragment key={index}>
          {child}
          {index < items.length - 1 && <View style={styles.divider} />}
        </Fragment>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------

interface ListRowProps {
  title: string;
  /** Başlığın altındaki ikincil satır. */
  meta?: string;
  /** Sol taraftaki yuvarlak işaretin içindeki ikon. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Dolu bir işaret istenirse (tamamlanmış durumu) bu renk kullanılır. */
  markerFill?: string;
  /** Soldaki işaret yerine renkli kare rozet (kategori ikonu gibi). */
  badgeColor?: string;
  disabled?: boolean;
  /** Sağda chevron gösterilsin mi (varsayılan: basılabilirse evet). */
  showChevron?: boolean;
  /** Sağda chevron yerine özel içerik. */
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function ListRow({
  title,
  meta,
  icon,
  markerFill,
  badgeColor,
  disabled = false,
  showChevron,
  trailing,
  onPress,
  accessibilityLabel,
}: ListRowProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();

  const chevronVisible = showChevron ?? (onPress !== undefined && !disabled);
  const markerIconColor = markerFill
    ? colors.text.onAccent
    : disabled
      ? colors.text.placeholder
      : colors.text.secondary;

  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      disabled={disabled || onPress === undefined}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ disabled }}
      accessibilityLabel={accessibilityLabel ?? title}
    >
      {badgeColor ? (
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          {icon ? <Ionicons name={icon} size={18} color={colors.text.onAccent} /> : null}
        </View>
      ) : icon ? (
        <View
          style={[
            styles.marker,
            markerFill ? { backgroundColor: markerFill, borderColor: markerFill } : null,
            disabled && !markerFill ? { borderColor: colors.border.default } : null,
          ]}
        >
          <Ionicons name={icon} size={14} color={markerIconColor} />
        </View>
      ) : null}

      <View style={styles.rowTextBlock}>
        <Text style={[styles.rowTitle, disabled && styles.rowTitleDisabled]}>{title}</Text>
        {meta ? (
          <Text style={styles.rowMeta} numberOfLines={2}>
            {meta}
          </Text>
        ) : null}
      </View>

      {trailing ?? (chevronVisible ? <Ionicons name="chevron-forward" size={16} color={colors.text.placeholder} /> : null)}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------

function createStyles(colors: Colors) {
  return {
    headerBlock: { gap: spacing.sm },
    headerRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    headerIcon: {
      width: 34,
      height: 34,
      borderRadius: radius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTextBlock: { flexShrink: 1, flexGrow: 1 },
    headerTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    headerSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    headerTrailing: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.placeholder },

    progressTrack: {
      height: 4,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden' as const,
    },
    progressFill: { height: 4, borderRadius: radius.full },

    group: {
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden' as const,
    },
    // Ayırıcı, işaretin genişliği kadar içeriden başlar — satırlar tek bir
    // metin sütunu gibi okunsun diye.
    divider: { height: 1, backgroundColor: colors.border.subtle, marginLeft: spacing.md + 34 },

    row: {
      minHeight: minTouchSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    marker: {
      width: 26,
      height: 26,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.border.strong,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    badge: {
      width: 34,
      height: 34,
      borderRadius: radius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    rowTextBlock: { flexShrink: 1, flexGrow: 1 },
    rowTitle: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.primary },
    rowTitleDisabled: { color: colors.text.placeholder },
    rowMeta: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
  };
}
