import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { useLocale } from '@context/LocaleContext';
import { useThemedStyles } from '@context/ThemeContext';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';

export type ToolRoute = 'Dictionary' | 'Browse' | 'SavedWords' | 'CultureHub';

interface ToolsSheetProps {
  visible: boolean;
  onClose: () => void;
  onOpen: (route: ToolRoute) => void;
}

/**
 * Dersler'in sağ üstündeki menü: sözlük, serbest çalışma, kelime defteri,
 * kültür. Yol ekranı tamamen derslere kalsın diye araçlar alt sayfada.
 */
export function ToolsSheet({ visible, onClose, onOpen }: ToolsSheetProps) {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const copy = t.units;
  const open = (route: ToolRoute) => {
    onClose();
    onOpen(route);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel={copy.toolsClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.grabber} />
        <Text style={styles.title} accessibilityRole="header">
          {copy.toolsTitle}
        </Text>
        <ListGroup>
          <ListRow icon="book-outline" title={copy.dictionaryTitle} meta={copy.dictionarySubtitle(INITIAL_VOCABULARY.length)} onPress={() => open('Dictionary')} />
          <ListRow icon="search-outline" title={copy.browseTitle} meta={copy.browseSubtitle} onPress={() => open('Browse')} />
          <ListRow icon="bookmark-outline" title={copy.savedTitle} meta={copy.savedSubtitle} onPress={() => open('SavedWords')} />
          <ListRow icon="globe-outline" title={copy.cultureTitle} meta={copy.cultureSubtitle} onPress={() => open('CultureHub')} />
        </ListGroup>
      </View>
    </Modal>
  );
}

function createStyles(colors: Colors) {
  return {
    scrim: { flex: 1, backgroundColor: colors.overlay.scrim },
    sheet: {
      backgroundColor: colors.background.primary,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
    },
    grabber: {
      alignSelf: 'center' as const,
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border.strong,
      marginBottom: spacing.md,
    },
    title: { fontFamily: fontFamily.display, fontSize: fontSize.heading2, color: colors.text.primary, marginBottom: spacing.md },
  };
}
