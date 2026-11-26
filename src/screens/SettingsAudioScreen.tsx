import { Switch, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Card } from '@components/common/Card';
import { SettingsPage, createSettingsStyles } from '@components/settings/SettingsPage';
import { SegmentOption } from '@components/settings/SegmentOption';
import { PLAYBACK_RATES, useAudioSettings } from '@context/AudioContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { SettingsStackScreenProps } from '@navigation/types';
import { AUDIO_CLIPS } from '@data/audioManifest';

const HAS_CLIPS = Object.keys(AUDIO_CLIPS).length > 0;

/** Ses: kart açılınca otomatik okuma, okuma hızı ve telefonun okuma sesinin durumu. */
export function SettingsAudioScreen(_props: SettingsStackScreenProps<'SettingsAudio'>) {
  const styles = useThemedStyles(createSettingsStyles);
  const colors = useThemeColors();
  const { autoPlayEnabled, setAutoPlayEnabled, answerSoundsEnabled, setAnswerSoundsEnabled, playbackRate, setPlaybackRate, voice } =
    useAudioSettings();
  const t = useT();
  const copy = t.settings.audio;
  const voiceText =
    voice.kind === 'unknown'
      ? copy.voiceUnknown
      : voice.kind === 'none'
        ? copy.voiceNone(HAS_CLIPS)
        : voice.voice.family === 'sr'
          ? copy.voiceSerbian
          : copy.voiceFallback(voice.voice.family);

  return (
    <SettingsPage>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowTextBlock}>
            <ScriptText style={styles.rowTitle}>{copy.autoPlay}</ScriptText>
            <ScriptText style={styles.rowSubtitle}>{copy.autoPlayDescription}</ScriptText>
          </View>
          <Switch
            value={autoPlayEnabled}
            onValueChange={setAutoPlayEnabled}
            trackColor={{ false: colors.border.default, true: colors.brand.primary }}
            thumbColor={colors.background.surface}
            accessibilityLabel={copy.autoPlay}
          />
        </View>
        <View style={styles.row}>
          <View style={styles.rowTextBlock}>
            <ScriptText style={styles.rowTitle}>{copy.answerSounds}</ScriptText>
            <ScriptText style={styles.rowSubtitle}>{copy.answerSoundsDescription}</ScriptText>
          </View>
          <Switch
            value={answerSoundsEnabled}
            onValueChange={setAnswerSoundsEnabled}
            trackColor={{ false: colors.border.default, true: colors.brand.primary }}
            thumbColor={colors.background.surface}
            accessibilityLabel={copy.answerSounds}
          />
        </View>
      </Card>

      <Card style={styles.card}>
        <ScriptText style={styles.rowTitle}>{copy.rate}</ScriptText>
        <View style={styles.options}>
          {PLAYBACK_RATES.map((rate) => (
            <SegmentOption key={rate} label={`${rate}x`} isActive={rate === playbackRate} onPress={() => setPlaybackRate(rate)} />
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <View style={styles.rowTextBlock} accessible accessibilityLabel={`${copy.deviceVoice}. ${voiceText}`}>
          <ScriptText style={styles.rowTitle}>{copy.deviceVoice}</ScriptText>
          <ScriptText style={styles.rowSubtitle}>{voiceText}</ScriptText>
        </View>
      </Card>
    </SettingsPage>
  );
}
