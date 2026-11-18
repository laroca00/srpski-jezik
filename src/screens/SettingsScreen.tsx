import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Switch, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Label } from '@components/common/Label';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useT } from '@context/LocaleContext';
import { ProfileSection } from '@components/settings/ProfileSection';
import { SubscriptionSection } from '@components/settings/SubscriptionSection';
import { LegalSection } from '@components/settings/LegalSection';
import { SegmentOption } from '@components/settings/SegmentOption';
import type { SettingsTabScreenProps } from '@navigation/types';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { PLAYBACK_RATES, useAudioSettings } from '@context/AudioContext';
import { ScriptToggle } from '@components/ScriptToggle';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { DAILY_GOAL_OPTIONS } from '@services/goalService';
import { useDesignTokens, useTextStyles, useTheme, useThemeColors, useThemedStyles, type ThemeMode } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { clearAllData } from '@services/databaseService';
import { clearAudioCache } from '@services/audioService';
import {
  getReminderSettings,
  requestReminderPermission,
  rescheduleReminders,
  saveReminderSettings,
  type ReminderSettings,
} from '@services/notificationService';
import { DEFAULT_REMINDER_TIME, REMINDER_TIME_OPTIONS, formatReminderTime } from '@utils/reminder';

const THEME_MODES: ThemeMode[] = ['light', 'dark', 'system'];

export function SettingsScreen(_props: SettingsTabScreenProps) {
  const colors = useThemeColors();
  const { cardBase } = useDesignTokens();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const { mode, setMode } = useTheme();
  const { goal, setGoal } = useDailyGoal();
  const { autoPlayEnabled, setAutoPlayEnabled, playbackRate, setPlaybackRate } = useAudioSettings();
  const t = useT();
  const [isResetting, setIsResetting] = useState(false);
  const tabBarHeight = useBottomTabBarHeight();
  const [reminder, setReminder] = useState<ReminderSettings>({ enabled: false, ...DEFAULT_REMINDER_TIME });

  useEffect(() => {
    getReminderSettings()
      .then(setReminder)
      .catch((error) => console.warn('Hatırlatma ayarı okunamadı:', error));
  }, []);

  const updateReminder = (next: ReminderSettings) => {
    setReminder(next);
    saveReminderSettings(next).catch((error) => console.warn('Hatırlatma kaydedilemedi:', error));
  };

  const handleReminderToggle = async (enabled: boolean) => {
    if (!enabled) {
      updateReminder({ ...reminder, enabled: false });
      return;
    }
    // İzin, kullanıcı anahtarı açtığı AN istenir — açılışta sormak, neden
    // sorulduğunu bilmeyen kullanıcıya "hayır" dedirtir ve sistem bir daha sormaz.
    const granted = await requestReminderPermission();
    if (!granted) {
      Alert.alert(t.settings.reminder.permissionTitle, t.settings.reminder.permissionBody, [
        { text: t.common.cancel, style: 'cancel' },
        { text: t.settings.reminder.openSettings, onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    updateReminder({ ...reminder, enabled: true });
  };

  const handleResetData = () => {
    Alert.alert(
      t.settings.data.reset,
      t.settings.data.confirmBody,
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: t.settings.data.confirm,
          style: 'destructive',
          onPress: async () => {
            setIsResetting(true);
            try {
              await clearAllData();
              await clearAudioCache();
              // Ayarlar silindi (hatırlatma kapalı sayılır); zamanlanmış bildirimler de gitmeli.
              await rescheduleReminders();
              setReminder({ enabled: false, ...DEFAULT_REMINDER_TIME });
              Alert.alert(t.common.done, t.settings.data.resetDone);
            } catch (error) {
              console.error('Veri sıfırlama hatası:', error);
              Alert.alert(t.common.error, t.settings.data.resetFailed);
            } finally {
              setIsResetting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <ScriptText style={textStyles.heading1}>{t.settings.title}</ScriptText>

        <ProfileSection />

        <SubscriptionSection />

        <View style={styles.section}>
          <Label style={styles.sectionTitle}>{t.settings.appearance.section}</Label>
          <View style={[cardBase, styles.row, styles.rateCard]}>
            <ScriptText style={styles.rowTitle}>{t.settings.appearance.theme}</ScriptText>
            <View style={styles.rateOptions}>
              {THEME_MODES.map((option) => (
                <SegmentOption
                  key={option}
                  label={t.settings.appearance[option]}
                  isActive={mode === option}
                  onPress={() => setMode(option)}
                />
              ))}
            </View>
          </View>

          <View style={[cardBase, styles.scriptCard]}>
            <View style={styles.rowTextBlock}>
              <ScriptText style={styles.rowTitle}>{t.settings.appearance.script}</ScriptText>
              <ScriptText style={styles.rowSubtitle}>{t.settings.appearance.scriptDescription}</ScriptText>
            </View>
            <ScriptToggle />
          </View>
        </View>

        <View style={styles.section}>
          <Label style={styles.sectionTitle}>{t.settings.goal.section}</Label>
          <View style={[cardBase, styles.row, styles.rateCard]}>
            <View style={styles.rowTextBlock}>
              <ScriptText style={styles.rowTitle}>{t.settings.goal.title}</ScriptText>
              <ScriptText style={styles.rowSubtitle}>{t.settings.goal.description}</ScriptText>
            </View>
            <View style={styles.rateOptions}>
              {DAILY_GOAL_OPTIONS.map((option) => (
                <SegmentOption
                  key={option}
                  label={String(option)}
                  isActive={goal === option}
                  onPress={() => {
                    setGoal(option).catch((error) => console.warn('Günlük hedef kaydedilemedi:', error));
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Label style={styles.sectionTitle}>{t.settings.reminder.section}</Label>
          <View style={[cardBase, styles.reminderCard]}>
            <View style={styles.row}>
              <View style={styles.rowTextBlock}>
                <ScriptText style={styles.rowTitle}>{t.settings.reminder.title}</ScriptText>
                <ScriptText style={styles.rowSubtitle}>{t.settings.reminder.description}</ScriptText>
              </View>
              <Switch
                value={reminder.enabled}
                onValueChange={(value) => {
                  handleReminderToggle(value).catch((error) => console.warn('Hatırlatma açılamadı:', error));
                }}
                trackColor={{ false: colors.border.default, true: colors.brand.primary }}
                thumbColor={colors.background.surface}
                accessibilityLabel={t.settings.reminder.title}
              />
            </View>
            {reminder.enabled && (
              <View style={styles.rateOptions}>
                {REMINDER_TIME_OPTIONS.map((option) => (
                  <SegmentOption
                    key={formatReminderTime(option.hour, option.minute)}
                    label={formatReminderTime(option.hour, option.minute)}
                    isActive={reminder.hour === option.hour && reminder.minute === option.minute}
                    onPress={() => updateReminder({ enabled: true, hour: option.hour, minute: option.minute })}
                  />
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Label style={styles.sectionTitle}>{t.settings.audio.section}</Label>

          <View style={[cardBase, styles.row]}>
            <View style={styles.rowTextBlock}>
              <ScriptText style={styles.rowTitle}>{t.settings.audio.autoPlay}</ScriptText>
              <ScriptText style={styles.rowSubtitle}>{t.settings.audio.autoPlayDescription}</ScriptText>
            </View>
            <Switch
              value={autoPlayEnabled}
              onValueChange={setAutoPlayEnabled}
              trackColor={{ false: colors.border.default, true: colors.brand.primary }}
              thumbColor={colors.background.surface}
            />
          </View>

          <View style={[cardBase, styles.row, styles.rateCard]}>
            <ScriptText style={styles.rowTitle}>{t.settings.audio.rate}</ScriptText>
            <View style={styles.rateOptions}>
              {PLAYBACK_RATES.map((rate) => (
                <SegmentOption key={rate} label={`${rate}x`} isActive={rate === playbackRate} onPress={() => setPlaybackRate(rate)} />
              ))}
            </View>
          </View>
        </View>

        <LegalSection />

        <View style={styles.section}>
          <Label style={styles.sectionTitle}>{t.settings.data.section}</Label>
          <Pressable style={[cardBase, styles.row]} onPress={handleResetData} disabled={isResetting}>
            <View style={styles.rowTextBlock}>
              <ScriptText style={[styles.rowTitle, styles.dangerText]}>{t.settings.data.reset}</ScriptText>
              <ScriptText style={styles.rowSubtitle}>{t.settings.data.resetDescription}</ScriptText>
            </View>
            {isResetting ? (
              <ActivityIndicator color={colors.feedback.error} />
            ) : (
              <Ionicons name="trash-outline" size={20} color={colors.feedback.error} />
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    scriptCard: { gap: spacing.sm },
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg },
    reminderCard: { gap: spacing.md },
    section: { marginTop: spacing.xl, gap: spacing.md },
    sectionTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      letterSpacing: 0.4,
    },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    // flex:1 KULLANILMAZ: flexBasis 0 demek ve bu blok dikey (column) kartların
    // içinde de kullanılıyor — orada yüksekliği sıfırlayıp başlığı görünmez
    // yapıyordu (Hedef ve Sırpça yazım kartlarının başlıkları bu yüzden kayıptı).
    rowTextBlock: { flexShrink: 1, paddingRight: spacing.md },
    rowTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    rowSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    rateCard: { flexDirection: 'column' as const, alignItems: 'stretch' as const, gap: spacing.sm },
    rateOptions: { flexDirection: 'row' as const, gap: spacing.sm },
    dangerText: { color: colors.feedback.error },
  };
}
