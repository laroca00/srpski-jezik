import { View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Card } from '@components/common/Card';
import { SettingsPage, createSettingsStyles } from '@components/settings/SettingsPage';
import { SegmentOption } from '@components/settings/SegmentOption';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { DAILY_GOAL_OPTIONS } from '@services/goalService';
import { useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { SettingsStackScreenProps } from '@navigation/types';

/** Günlük kelime hedefi. */
export function SettingsGoalScreen(_props: SettingsStackScreenProps<'SettingsGoal'>) {
  const styles = useThemedStyles(createSettingsStyles);
  const { goal, setGoal } = useDailyGoal();
  const t = useT();
  const copy = t.settings.goal;

  return (
    <SettingsPage>
      <Card style={styles.card}>
        <View>
          <ScriptText style={styles.rowTitle}>{copy.title}</ScriptText>
          <ScriptText style={styles.rowSubtitle}>{copy.description}</ScriptText>
        </View>
        <View style={styles.options}>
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
      </Card>
    </SettingsPage>
  );
}
