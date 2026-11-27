import { TabScrollView } from '@components/layout/TabScrollView';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScriptText } from '@components/common/ScriptText';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { useLocale } from '@context/LocaleContext';
import { useTextStyles, useTheme, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useAudioSettings } from '@context/AudioContext';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { getReminderSettings, type ReminderSettings } from '@services/notificationService';
import { formatReminderTime } from '@utils/reminder';
import { getPlacementRecord, type PlacementRecord } from '@services/placementService';
import { placementStartUnitId } from '@utils/placement';
import { UNITS } from '@data/lessonData';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { SettingsStackScreenProps } from '@navigation/types';

/**
 * Ayarlar kökü: iOS Ayarlar düzeni. Tek uzun ekran yerine gruplu satırlar,
 * her biri kendi sayfasını açar ve sağında şu anki değeri gösterir — kullanıcı
 * hangi sayfaya gireceğini açmadan bilir (HIG settings.md: az sayıda,
 * kolay bulunan ayar).
 */
export function SettingsScreen({ navigation }: SettingsStackScreenProps<'SettingsHome'>) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, profile } = useLocale();
  const { mode } = useTheme();
  const { goal } = useDailyGoal();
  const { playbackRate } = useAudioSettings();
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TabScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]} showsVerticalScrollIndicator={false}>
        <ScriptText style={[textStyles.heading1, styles.title]}>{copy.title}</ScriptText>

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
            meta={copy.appearance[mode]}
            onPress={() => navigation.navigate('SettingsAppearance')}
          />
        </ListGroup>

        <View style={styles.gap} />

        <ListGroup>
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
            meta={`${playbackRate}x`}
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
      </TabScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg },
    title: { marginBottom: spacing.lg },
    gap: { height: spacing.lg },
  };
}
