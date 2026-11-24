import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import type { LessonsStackScreenProps } from "@navigation/types";
import { ListGroup, ListRow } from "@components/common/ListGroup";
import { Button } from "@components/common/Button";
import { INITIAL_VOCABULARY } from "@data/initialData";
import { fontFamily, fontSize, lineHeight } from "@design/typography";
import { spacing } from "@design/spacing";
import { useThemedStyles } from "@context/ThemeContext";
import { useLocale } from "@context/LocaleContext";
import { getSavedWordIds } from "@services/savedWordsService";
import { meaningOf } from "@utils/localize";
import type { VocabularyItem } from "@/types/vocabulary";
import type { Colors } from "@design/colors";

const BY_ID = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

/** Kelime defteri: kelime sayfasında yer işaretine eklenenler, en son eklenen önce. */
export function SavedWordsScreen({
  navigation,
}: LessonsStackScreenProps<"SavedWords">) {
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const [words, setWords] = useState<VocabularyItem[] | null>(null);

  // Kelime sayfasında işaret kaldırılıp geri dönülünce liste güncel olsun.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getSavedWordIds()
        .then(
          (ids) => active && setWords(ids.flatMap((id) => BY_ID.get(id) ?? [])),
        )
        .catch((error) => console.warn("[SavedWords] okunamadı:", error));
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: tabBarHeight + spacing.lg },
      ]}
    >
      {words && words.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t.savedWords.emptyTitle}</Text>
          <Text style={styles.emptyBody}>{t.savedWords.emptyBody}</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {words && words.length >= 2 ? (
            <Button
              label={t.savedWords.study(words.length)}
              icon="albums-outline"
              onPress={() =>
                navigation.navigate("Flashcard", {
                  categoryId: "saved",
                  categoryName: t.nav.savedWords,
                  wordIds: words.map((word) => word.id),
                })
              }
            />
          ) : null}
          <ListGroup>
            {(words ?? []).map((word) => (
              <ListRow
                key={word.id}
                title={word.serbian}
                meta={meaningOf(word, language)}
                icon="bookmark"
                onPress={() =>
                  navigation.navigate("WordDetail", { wordId: word.id })
                }
              />
            ))}
          </ListGroup>
        </View>
      )}
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return {
    screen: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg },
    list: { gap: spacing.md },
    empty: { gap: spacing.sm, paddingTop: spacing.xl },
    emptyTitle: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.heading1,
      lineHeight: lineHeight.heading1,
      color: colors.text.primary,
    },
    emptyBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      color: colors.text.secondary,
    },
  };
}
