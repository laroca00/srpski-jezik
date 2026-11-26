import { useState } from 'react';
import { Alert, Linking, Pressable, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LegalDocumentModal } from '@components/legal/LegalDocumentModal';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { exportAllData } from '@services/databaseService';
import { LEGAL_DOCUMENT_IDS, type LegalDocumentId } from '@data/legal';
import { LANDMARKS } from '@data/landmarks';
import { MONETIZATION_ENABLED } from '@/config/features';
import type { Colors } from '@design/colors';

// Satış yokken abonelik koşulları gösterilmez: ortada satılan bir abonelik yok.
const VISIBLE_DOCUMENTS = LEGAL_DOCUMENT_IDS.filter((id) => MONETIZATION_ENABLED || id !== 'subscription');

/**
 * Ayarlar > Gizlilik ve yasal: dört metin, verini dışa aktarma (erişim/taşıma
 * hakkı) ve hesap/veri silme açıklaması. Silmenin kendisi hemen altındaki
 * "Veri" bölümündeki sıfırlama — iki ayrı düğme olmasın.
 */
export function LegalSection() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const copy = t.legal;
  const [openDocument, setOpenDocument] = useState<LegalDocumentId | null>(null);

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      await Share.share({ title: copy.exportData, message: JSON.stringify(data, null, 2) });
    } catch (error) {
      console.warn('Veri dışa aktarılamadı:', error);
      Alert.alert(t.common.error, copy.exportFailed);
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.group}>
        {VISIBLE_DOCUMENTS.map((id, index) => (
          <Pressable
            key={id}
            style={[styles.row, index > 0 && styles.divider]}
            onPress={() => setOpenDocument(id)}
            accessibilityRole="button"
          >
            <Ionicons name="document-text-outline" size={18} color={colors.text.secondary} />
            <Text style={styles.rowTitle}>{copy.documents[id]}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.text.placeholder} />
          </Pressable>
        ))}
        <Pressable
          style={[styles.row, styles.divider]}
          onPress={() => {
            handleExport().catch(() => undefined);
          }}
          accessibilityRole="button"
        >
          <Ionicons name="download-outline" size={18} color={colors.brand.primary} />
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{copy.exportData}</Text>
            <Text style={styles.rowSubtitle}>{copy.exportDescription}</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.note}>
        <Text style={styles.noteTitle}>{copy.accountTitle}</Text>
        <Text style={styles.noteBody}>{copy.accountBody}</Text>
      </View>

      {/* Ana Sayfa fotoğrafları CC BY-SA: fotoğrafçı ve lisans burada, satır Commons sayfasını açar. */}
      <View style={styles.note}>
        <Text style={styles.noteTitle}>{copy.photoCredits}</Text>
        <View style={styles.group}>
          {LANDMARKS.map((item, index) => (
            <Pressable
              key={item.id}
              style={[styles.row, index > 0 && styles.divider]}
              onPress={() => {
                Linking.openURL(item.sourceUrl).catch(() => undefined);
              }}
              accessibilityRole="link"
              accessibilityLabel={copy.photoCreditA11y(item.name, item.author, item.license)}
            >
              <Ionicons name="image-outline" size={18} color={colors.text.secondary} />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{item.name}</Text>
                {/* Fotoğrafçı adı Kiril olabilir (Делфина) */}
                <ScriptText style={styles.rowSubtitle}>{`${item.author}, ${item.license}`}</ScriptText>
              </View>
              <Ionicons name="open-outline" size={16} color={colors.text.placeholder} />
            </Pressable>
          ))}
        </View>
      </View>

      <LegalDocumentModal documentId={openDocument} onClose={() => setOpenDocument(null)} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    section: { marginTop: spacing.xl, gap: spacing.md },
    group: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, paddingHorizontal: spacing.md },
    row: { minHeight: minTouchSize + 8, flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, paddingVertical: spacing.sm },
    divider: { borderTopWidth: 1, borderTopColor: colors.border.subtle },
    rowText: { flexShrink: 1, flexGrow: 1 },
    rowTitle: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.primary },
    rowSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    note: { paddingHorizontal: spacing.xs, gap: spacing.xs },
    noteTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    noteBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 19, color: colors.text.secondary },
  };
}
