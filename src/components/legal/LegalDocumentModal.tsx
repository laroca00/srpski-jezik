import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, minTouchSize, hitSlop } from '@design/spacing';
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

/**
 * Yasal metinler rota değil Modal: hem Ayarlar sekmesinden (stack'i yok) hem
 * paywall'un içinden (kendisi Modal) açılabilmeli.
 */
export function LegalDocumentModal({ documentId, onClose }: LegalDocumentModalProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const document = documentId ? getLegalDocument(documentId, language) : null;
  const [year, month, day] = LEGAL_CONFIG.effectiveDate.split('-').map(Number);

  return (
    <Modal visible={document !== null} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Text style={styles.topTitle} numberOfLines={1} accessibilityRole="header">
            {document?.title}
          </Text>
          <Pressable onPress={onClose} hitSlop={hitSlop} style={styles.close} accessibilityRole="button" accessibilityLabel={t.common.close}>
            <Ionicons name="close" size={24} color={colors.text.secondary} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.updated}>{t.legal.updated(t.format.dateWithYear(new Date(year, month - 1, day)))}</Text>
          {document?.sections.map((section) => (
            <View key={section.heading} style={styles.section}>
              <Text style={styles.heading}>{section.heading}</Text>
              <Text style={styles.body}>{section.body}</Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    topBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingLeft: spacing.lg,
      paddingRight: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.subtle,
    },
    topTitle: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    close: { width: minTouchSize, height: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    content: { padding: spacing.lg, gap: spacing.lg },
    updated: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },
    section: { gap: spacing.xs },
    heading: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    body: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.secondary },
  };
}
