import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from '@components/common/GlassSurface';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, minTouchSize, hitSlop, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { getLegalDocument, type LegalDocumentId } from '@data/legal';
import { LEGAL_CONFIG } from '@/config/legal';
import type { Colors } from '@design/colors';

interface LegalDocumentModalProps {
  /** null: kapalı. */
  documentId: LegalDocumentId | null;
  onClose: () => void;
}

/** Tutma çubuğu + başlık satırının yüksekliği: içerik bu kadar aşağıdan başlar. */
const BAR_HEIGHT = 64;

/**
 * Yasal metinler rota değil Modal: hem Ayarlar'dan hem paywall'un içinden
 * (kendisi Modal) açılabilmeli.
 *
 * Sheet olarak sunulur (HIG sheets.md): iOS'ta sayfa tipi sheet, aşağı
 * kaydırınca kapanır; üstte tutma çubuğu; Kapat düğmesi ayrıca var. Başlık
 * çubuğu cam (yüzen işlevsel katman), metin altından kayarak akar.
 */
export function LegalDocumentModal({ documentId, onClose }: LegalDocumentModalProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { t, language } = useLocale();
  const document = documentId ? getLegalDocument(documentId, language) : null;
  const [year, month, day] = LEGAL_CONFIG.effectiveDate.split('-').map(Number);
  // iOS sayfa sheet'i kendi üst boşluğunu bırakır; Android'de tam ekran, durum çubuğu kadar in.
  const topInset = Platform.OS === 'ios' ? 0 : insets.top;

  return (
    <Modal
      visible={document !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        <ScrollView contentContainerStyle={[styles.content, { paddingTop: topInset + BAR_HEIGHT + spacing.md, paddingBottom: insets.bottom + spacing.xl }]}>
          <Text style={styles.updated}>{t.legal.updated(t.format.dateWithYear(new Date(year, month - 1, day)))}</Text>
          {document?.sections.map((section) => (
            <View key={section.heading} style={styles.section}>
              <Text style={styles.heading}>{section.heading}</Text>
              <Text style={styles.body}>{section.body}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={[styles.bar, { paddingTop: topInset }]}>
          <GlassSurface />
          <View style={styles.grabber} />
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
              {document?.title}
            </Text>
            <Pressable onPress={onClose} hitSlop={hitSlop} style={styles.close} accessibilityRole="button" accessibilityLabel={t.common.close}>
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
    bar: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      borderBottomWidth: 1,
      borderBottomColor: colors.glass.border,
    },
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
    updated: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },
    section: { gap: spacing.xs },
    heading: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    body: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.secondary },
  };
}
