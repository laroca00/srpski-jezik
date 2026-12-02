import { useCallback, useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { TabScrollView } from '@components/layout/TabScrollView';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { SettingsHeader, SHEET_OVERLAP } from '@components/settings/SettingsHeader';
import { useLocale } from '@context/LocaleContext';
import { useTheme, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useAudioSettings } from '@context/AudioContext';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { getReminderSettings, type ReminderSettings } from '@services/notificationService';
import { formatReminderTime } from '@utils/reminder';
import { getPlacementRecord, type PlacementRecord } from '@services/placementService';
import { placementStartUnitId } from '@utils/placement';
import { tapFeedback } from '@services/haptics';
import { UNITS } from '@data/lessonData';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { SettingsStackScreenProps } from '@navigation/types';

/**
 * Ayarlar kökü. Üstte marka bloğu (avatar, ad, hızlı düğmeler), altında
 * yuvarlak köşeli bir sayfa olarak gruplar. Açıp kapatılan ayarlar satırın
 * içinde anahtarla değişir; seçim gerektirenler kendi sayfasını açar ve
 * sağda şu anki değeri gösterir.
 */
export function SettingsScreen({ navigation }: SettingsStackScreenProps<'SettingsHome'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, profile } = useLocale();
  const { mode, scheme, setMode } = useTheme();
  const { goal } = useDailyGoal();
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
  // Açık temada beyaz, koyuda açık nötr başparmak: iki temada da kanalın üstünde seçilir.
  const switchColors = {
    trackColor: { false: colors.border.strong, true: colors.brand.primary },
    thumbColor: isDark ? colors.text.primary : colors.background.surface,
  };
  const toggle = (setter: (value: boolean) => void, value: boolean) => () => {
    tapFeedback();
    setter(value);
  };
  const setDark = (dark: boolean) => setMode(dark ? 'dark' : 'light');

  return (
    <View style={styles.container}>
      <TabScrollView contentContainerStyle={{ paddingBottom: tabBarHeight + spacing.lg }} showsVerticalScrollIndicator={false}>
        <SettingsHeader
          subtitle={`${languageName}, ${copy.goal.perDay(goal).toLocaleLowerCase(profile.language)}`}
          onEditProfile={() => navigation.navigate('SettingsProfile')}
          onChangeGoal={() => navigation.navigate('SettingsGoal')}
        />

        <View style={styles.sheet}>
          <Text style={styles.groupLabel}>{copy.home.quick}</Text>
          <ListGroup>
            <ListRow
              icon="moon-outline"
              badgeColor={colors.accent.slateBlue}
              title={copy.home.darkMode}
              meta={copy.home.darkModeDescription}
              onPress={toggle(setDark, !isDark)}
              accessibilityLabel={copy.home.darkMode}
              trailing={<Switch value={isDark} onValueChange={setDark} {...switchColors} accessibilityLabel={copy.home.darkMode} />}
            />
            <ListRow
              icon="play-circle-outline"
              badgeColor={colors.brand.primary}
              title={copy.audio.autoPlay}
              meta={copy.audio.autoPlayDescription}
              onPress={toggle(setAutoPlayEnabled, !autoPlayEnabled)}
              trailing={<Switch value={autoPlayEnabled} onValueChange={setAutoPlayEnabled} {...switchColors} accessibilityLabel={copy.audio.autoPlay} />}
            />
            <ListRow
              icon="musical-notes-outline"
              badgeColor={colors.brand.secondary}
              title={copy.audio.answerSounds}
              meta={copy.audio.answerSoundsDescription}
              onPress={toggle(setAnswerSoundsEnabled, !answerSoundsEnabled)}
              trailing={
                <Switch value={answerSoundsEnabled} onValueChange={setAnswerSoundsEnabled} {...switchColors} accessibilityLabel={copy.audio.answerSounds} />
              }
            />
          </ListGroup>

          <View style={styles.gap} />

          <ListGroup>
            <ListRow
              icon="person-outline"
              badgeColor={colors.brand.primary}
              title={copy.profile.section}
              meta={profile.name ? `${profile.name}, ${languageName}` : languageName}
              onPress={() => navigation.navigate('SettingsProfile')}
            />
            <ListRow
              icon="contrast-outline"
              badgeColor={colors.accent.slateBlue}
              title={copy.appearance.section}
              meta={`${copy.appearance.theme}: ${copy.appearance[mode]}`}
              onPress={() => navigation.navigate('SettingsAppearance')}
            />
            <ListRow
              icon="flag-outline"
              badgeColor={colors.accent.clay}
              title={copy.goal.section}
              meta={copy.goal.perDay(goal)}
              onPress={() => navigation.navigate('SettingsGoal')}
            />
            <ListRow
              icon="notifications-outline"
              badgeColor={colors.accent.wine}
              title={copy.reminder.section}
              meta={reminder ? (reminder.enabled ? formatReminderTime(reminder.hour, reminder.minute) : copy.reminder.off) : undefined}
              onPress={() => navigation.navigate('SettingsReminder')}
            />
            <ListRow
              icon="volume-medium-outline"
              badgeColor={colors.accent.slateBlue}
              title={copy.audio.section}
              meta={copy.home.speedMeta(playbackRate)}
              onPress={() => navigation.navigate('SettingsAudio')}
            />
            <ListRow
              icon="podium-outline"
              badgeColor={colors.brand.primary}
              title={t.placement.settingsRow}
              meta={placementMeta}
              onPress={() => navigation.navigate('SettingsPlacement')}
            />
          </ListGroup>

          <View style={styles.gap} />

          <ListGroup>
            <ListRow
              icon="shield-checkmark-outline"
              badgeColor={colors.text.secondary}
              title={t.legal.section}
              meta={copy.data.section}
              onPress={() => navigation.navigate('SettingsPrivacy')}
            />
          </ListGroup>
        </View>
      </TabScrollView>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    // Başlık bloğunun üstüne binen sayfa: yalnızca üst köşeler yuvarlak.
    sheet: {
      marginTop: -SHEET_OVERLAP,
      backgroundColor: colors.background.primary,
      borderTopLeftRadius: radius.xl + spacing.sm,
      borderTopRightRadius: radius.xl + spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    groupLabel: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginBottom: spacing.sm,
      marginLeft: spacing.xs,
    },
    gap: { height: spacing.lg },
  };
}
