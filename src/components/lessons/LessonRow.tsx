import { Ionicons } from '@expo/vector-icons';
import { ListRow } from '@components/common/ListGroup';
import { useLocale } from '@context/LocaleContext';
import { getDialogueById } from '@data/dialogueData';
import { getStoryById } from '@data/storyData';
import { getRoleplaySceneById } from '@data/roleplayData';
import { roleplayReplyRange } from '@utils/roleplay';
import { MAX_LESSON_LEVEL } from '@utils/difficulty';
import { formatPercentage } from '@utils/formatters';
import { localized } from '@utils/localize';
import type { LessonState } from '@/types/lesson';

const KIND_ICON: Record<LessonState['lesson']['kind'], keyof typeof Ionicons.glyphMap> = {
  vocabulary: 'layers-outline',
  grammar: 'book-outline',
  review: 'refresh-outline',
  dialogue: 'chatbubbles-outline',
  story: 'reader-outline',
  roleplay: 'people-outline',
};

function roleplayMeta(format: (min: number, max: number) => string, sceneId: string | undefined): string {
  const scene = getRoleplaySceneById(sceneId ?? '');
  if (!scene) return '';
  const replies = roleplayReplyRange(scene);
  return format(replies.min, replies.max);
}

interface LessonRowProps {
  lessonState: LessonState;
  /** Tamamlanmış dersin işaret dolgusu: ünitenin kimlik rengi. */
  unitColor: string;
  onPress: () => void;
}

/** Bir dersin liste satırı: tür ikonu ya da tamamlandı/kilitli işareti + başlık + içerik özeti. */
export function LessonRow({ lessonState, unitColor, onPress }: LessonRowProps) {
  const { lesson, isCompleted, isLocked, bestAccuracy, level } = lessonState;
  const { t, language } = useLocale();
  const copy = t.units;
  const title = localized(lesson, 'title', language);

  const meta =
    (lesson.kind === 'grammar'
      ? copy.grammar
      : lesson.kind === 'review'
        ? copy.reviewWords(lesson.wordIds.length)
        : lesson.kind === 'dialogue'
          ? copy.dialogueMeta(getDialogueById(lesson.dialogueId ?? '')?.lines.length ?? 0)
          : lesson.kind === 'story'
            ? copy.storyMeta(getStoryById(lesson.storyId ?? '')?.sentences.length ?? 0)
            : lesson.kind === 'roleplay'
              ? roleplayMeta(t.browse.roleplayMeta, lesson.roleplayId)
              : copy.words(lesson.wordIds.length)) +
    (isCompleted && bestAccuracy !== undefined && lesson.kind === 'review' ? ` · ${formatPercentage(t, bestAccuracy)}` : '') +
    (isCompleted && lesson.kind === 'vocabulary' ? copy.levelMeta(level, MAX_LESSON_LEVEL) : '');

  return (
    <ListRow
      title={title}
      meta={meta}
      icon={isCompleted ? 'checkmark' : isLocked ? 'lock-closed' : KIND_ICON[lesson.kind]}
      markerFill={isCompleted ? unitColor : undefined}
      disabled={isLocked}
      onPress={onPress}
      accessibilityLabel={`${title}${isCompleted ? copy.completedA11y : isLocked ? copy.lockedA11y : ''}`}
    />
  );
}
