import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabScrollView } from '@components/layout/TabScrollView';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { LiquidSwitch } from '@components/common/LiquidSwitch';
import { StudentCard } from '@components/settings/StudentCard';
import { useLocale } from '@context/LocaleContext';
import { useTheme, useThemedStyles } from '@context/ThemeContext';
import { useAudioSettings } from '@context/AudioContext';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { useLessons } from '@hooks/useLessons';
import { useStatistics } from '@hooks/useStatistics';
import { useGamification } from '@hooks/useGamification';
import { getReminderSettings, type ReminderSettings } from '@services/notificationService';
import { formatReminderTime } from '@utils/reminder';
import { getPlacementRecord, type PlacementRecord } from '@services/placementService';
import { placementStartUnitId } from '@utils/placement';
import { tapFeedback } from '@services/haptics';
import { UNITS } from '@data/lessonData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { SettingsStackScreenProps } from '@navigation/types';

/**
 * Ayarlar kökü (2 Aralık yeniden tasarım). Üstte tek dolu blok olarak öğrenci
 * kartı (seviye, bilinen kelime, seri; basınca profil). Altında başlıklı düz
 * gruplar: hızlı anahtarlar, öğrenme, uygulama, gizlilik. Satır ikonları nötr
 * karoda; renk yalnızca kartta. Seçim gerektiren ayar kendi sayfasını açar ve
 * şu anki değeri satırın altında gösterir.
 */
export function SettingsScreen({ navigation }: SettingsStackScreenProps<'SettingsHome'>) {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, profile } = useLocale();
  const { mode, scheme, setMode } = useTheme();
  const { goal } = useDailyGoal();
  const { nextLesson, units } = useLessons();
  const { stats } = useStatistics();
  const { streak } = useGamification();
  const { playbackRate, autoPlayEnabled, setAutoPlayEnabled, answerSoundsEnabled, setAnswerSoundsEnabled } = useAudioSettings();
  const [reminder, setReminder] = useState<ReminderSettings | null>(null);
  // undefined = henüz okunmadı, null = test hiç yapılmadı.
  const [placement, setPlacement] = useState<PlacementRecord | null | undefined>(undefined);
  const copy = t.settings;

  // Hatırlatma context'te değil; alt sayfadan dönünce satırın değeri tazelensin.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getReminderSettings()
        .then((value) => {
          if (!cancelled) setReminder(value);
        })
        .catch((error) => console.warn('Hatırlatma ayarı okunamadı:', error));
      getPlacementRecord()
        .then((value) => {
          if (!cancelled) setPlacement(value);
        })
        .catch((error) => console.warn('Seviye testi sonucu okunamadı:', error));
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const languageName = profile.language === 'tr' ? 'Türkçe' : 'English';
  const placementMeta =
    placement === undefined
      ? undefined
      : placement === null
        ? t.placement.settingsNotTaken
        : t.placement.settingsMeta(
            placement.unitId === null
              ? null
              : (UNITS.find((unit) => unit.id === placementStartUnitId(placement.unitId, UNITS.map((item) => item.id)))?.order ?? null),
          );

  const isDark = scheme === 'dark';
  const toggle = (setter: (value: boolean) => void, value: boolean) => () => {
    tapFeedback();
    setter(value);
  };
  const setDark = (dark: boolean) => setMode(dark ? 'dark' : 'light');
  // Öğrencinin seviyesi sıradaki dersin ünitesinden; hepsi bittiyse son ünitenin seviyesi.
  const level = nextLesson ? (units.find((state) => state.lessons.some((item) => item.lesson.id === nextLesson.lesson.id))?.unit.level ?? 'A1') : (UNITS[UNITS.length - 1]?.level ?? 'A1');

  return (
    <View style={styles.container}>
      <TabScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md, paddingBottom: tabBarHeight + spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title} accessibilityRole="header">
          {copy.title}
        </Text>

        <StudentCard level={level} knownWords={stats.wordsKnown} streak={streak} onPress={() => navigation.navigate('SettingsProfile')} />

        <Text style={styles.groupLabel}>{copy.home.quick}</Text>
        <ListGroup>
          <ListRow
            icon="moon-outline"
            title={copy.home.darkMode}
            meta={copy.home.darkModeMeta}
            onPress={toggle(setDark, !isDark)}
            trailing={<LiquidSwitch value={isDark} onValueChange={setDark} accessibilityLabel={copy.home.darkMode} />}
          />
          <ListRow
            icon="play-circle-outline"
            title={copy.audio.autoPlay}
            meta={copy.home.autoPlayMeta}
            onPress={toggle(setAutoPlayEnabled, !autoPlayEnabled)}
            trailing={<LiquidSwitch value={autoPlayEnabled} onValueChange={setAutoPlayEnabled} accessibilityLabel={copy.audio.autoPlay} />}
          />
          <ListRow
            icon="musical-notes-outline"
            title={copy.audio.answerSounds}
            meta={copy.home.answerSoundsMeta}
            onPress={toggle(setAnswerSoundsEnabled, !answerSoundsEnabled)}
            trailing={<LiquidSwitch value={answerSoundsEnabled} onValueChange={setAnswerSoundsEnabled} accessibilityLabel={copy.audio.answerSounds} />}
          />
        </ListGroup>

        <Text style={styles.groupLabel}>{copy.home.learning}</Text>
        <ListGroup>
          <ListRow icon="flag-outline" title={copy.goal.section} meta={copy.goal.perDay(goal)} onPress={() => navigation.navigate('SettingsGoal')} />
          <ListRow
            icon="notifications-outline"
            title={copy.reminder.section}
            meta={reminder ? (reminder.enabled ? formatReminderTime(reminder.hour, reminder.minute) : copy.reminder.off) : undefined}
            onPress={() => navigation.navigate('SettingsReminder')}
          />
          <ListRow icon="volume-medium-outline" title={copy.audio.section} meta={copy.home.speedMeta(playbackRate)} onPress={() => navigation.navigate('SettingsAudio')} />
          <ListRow icon="podium-outline" title={t.placement.settingsRow} meta={placementMeta} onPress={() => navigation.navigate('SettingsPlacement')} />
        </ListGroup>

        <Text style={styles.groupLabel}>{copy.home.app}</Text>
        <ListGroup>
          <ListRow
            icon="person-outline"
            title={copy.profile.section}
            meta={profile.name ? `${profile.name}, ${languageName}` : languageName}
            onPress={() => navigation.navigate('SettingsProfile')}
          />
          <ListRow
            icon="contrast-outline"
            title={copy.appearance.section}
            meta={`${copy.appearance.theme}: ${copy.appearance[mode]}`}
            onPress={() => navigation.navigate('SettingsAppearance')}
          />
        </ListGroup>

        <Text style={styles.groupLabel}>{copy.home.privacy}</Text>
        <ListGroup>
          <ListRow icon="shield-checkmark-outline" title={t.legal.section} meta={copy.data.section} onPress={() => navigation.navigate('SettingsPrivacy')} />
        </ListGroup>
      </TabScrollView>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { paddingHorizontal: spacing.lg },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.heading1,
      lineHeight: lineHeight.heading1,
      color: colors.text.primary,
      marginBottom: spacing.lg,
    },
    // Grup başlığı kendi grubuna yakın (8), üstteki gruptan uzak (32).
    groupLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xl,
      marginBottom: spacing.sm,
      marginLeft: spacing.xs,
    },
  };
}
