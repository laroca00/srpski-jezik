import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';
import type { ProgressDashboard } from '@services/progressDashboardService';
import type { Skill } from '@utils/skills';

export interface SkillRow {
  skill: Skill;
  label: string;
  value: string;
  ratio: number;
  color: string;
  hint: string;
}

/** Ana Sayfa kartı ve İlerleme ekranı aynı satırları gösterir — tek yerde kurulur. */
export function buildSkillRows(dashboard: ProgressDashboard, t: Messages, colors: Colors): SkillRow[] {
  const { skills, answered } = dashboard;
  const copy = t.progress;
  const percent = (ratio: number) => t.format.percent(Math.round(ratio * 100));
  const scored = (skill: 'grammar' | 'listening' | 'reading') => (answered[skill] === 0 ? copy.noData : percent(skills[skill]));

  return [
    {
      skill: 'vocabulary',
      label: copy.skills.vocabulary,
      value: copy.words(dashboard.learnedWords),
      ratio: skills.vocabulary,
      color: colors.brand.primary,
      hint: copy.skillHints.vocabulary(dashboard.learnedWords, dashboard.totalWords),
    },
    {
      skill: 'grammar',
      label: copy.skills.grammar,
      value: scored('grammar'),
      ratio: skills.grammar,
      color: colors.accent.slateBlue,
      hint: copy.skillHints.grammar,
    },
    {
      skill: 'listening',
      label: copy.skills.listening,
      value: scored('listening'),
      ratio: skills.listening,
      color: colors.accent.clay,
      hint: copy.skillHints.listening,
    },
    {
      skill: 'speaking',
      label: copy.skills.speaking,
      value: dashboard.spokenSentences === 0 ? copy.noData : percent(skills.speaking),
      ratio: skills.speaking,
      color: colors.accent.wine,
      hint: copy.skillHints.speaking(dashboard.spokenSentences, dashboard.totalWords),
    },
    {
      skill: 'reading',
      label: copy.skills.reading,
      value: scored('reading'),
      ratio: skills.reading,
      color: colors.brand.secondary,
      hint: copy.skillHints.reading,
    },
  ];
}
