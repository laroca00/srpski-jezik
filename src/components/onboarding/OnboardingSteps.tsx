import { View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Input } from '@components/common/Input';
import { useLocale } from '@context/LocaleContext';
import { useTextStyles, useThemedStyles } from '@context/ThemeContext';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { DAILY_GOAL_OPTIONS } from '@services/goalService';
import { PROFILE_NAME_MAX_LENGTH } from '@services/profileService';
import { toCyrillic } from '@utils/transliterate';
import type { ScriptPreference } from '@/types/alphabet';
import type { AppLanguage } from '@/types/profile';
import { OnboardingChoice } from './OnboardingChoice';
import { PreviewCard } from './PreviewCard';
import { StepHeader } from './StepHeader';

const LANGUAGES: AppLanguage[] = ['tr', 'en'];

/**
 * İlk adım, çünkü sonraki her adım bu seçimin dilinde gösterilir. Seçim
 * anında önizlenir (kaydedilmez): kullanıcı dokunduğu an ekran o dile döner.
 */
export function LanguageStep() {
  const { profile, t, preview } = useLocale();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.step}>
      <StepHeader eyebrow={t.onboarding.language.eyebrow} title={t.onboarding.language.title} body={t.onboarding.language.body} />
      <View style={styles.choices}>
        {LANGUAGES.map((language) => (
          <OnboardingChoice
            key={language}
            title={t.languageNames[language]}
            description={t.languageDescriptions[language]}
            isActive={profile.language === language}
            onPress={() => preview({ language })}
          />
        ))}
      </View>
      <OnboardingChoice
        kind="checkbox"
        title={t.onboarding.language.bilingualTitle}
        description={t.onboarding.language.bilingualDescription}
        isActive={profile.bilingual}
        onPress={() => preview({ bilingual: !profile.bilingual })}
      />
    </View>
  );
}

export function WelcomeStep() {
  const { profile, t } = useLocale();
  const styles = useThemedStyles(createStyles);
  // Önizleme, gerçek kartın iki dilli davranışını aynen gösterir.
  const meaning = profile.bilingual ? (profile.language === 'tr' ? 'Merhaba · Hello' : 'Hello · Merhaba') : t.onboarding.welcome.meaning;

  return (
    <View style={styles.step}>
      <PreviewCard badge={t.onboarding.welcome.badge} word="Zdravo" caption="[ˈzdravo]" meaning={meaning} />
      <StepHeader eyebrow={t.onboarding.welcome.eyebrow} title={t.onboarding.welcome.title} body={t.onboarding.welcome.body} />
    </View>
  );
}

export function NameStep({ onSubmit }: { onSubmit: () => void }) {
  const { profile, t, preview } = useLocale();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.step}>
      <StepHeader eyebrow={t.onboarding.name.eyebrow} title={t.onboarding.name.title} body={t.onboarding.name.body} />
      <View style={styles.choices}>
        <Input
          value={profile.name}
          onChangeText={(name) => preview({ name })}
          placeholder={t.onboarding.name.placeholder}
          maxLength={PROFILE_NAME_MAX_LENGTH}
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          onSubmitEditing={onSubmit}
          accessibilityLabel={t.onboarding.name.placeholder}
        />
      </View>
    </View>
  );
}

export function GoalStep({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const { t } = useLocale();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.step}>
      <StepHeader eyebrow={t.onboarding.goal.eyebrow} title={t.onboarding.goal.title} body={t.onboarding.goal.body} />
      <View style={styles.choices}>
        {DAILY_GOAL_OPTIONS.map((option) => (
          <OnboardingChoice
            key={option}
            title={t.onboarding.goal.levels[option] ?? String(option)}
            description={t.onboarding.goal.words(option)}
            isActive={value === option}
            onPress={() => onChange(option)}
          />
        ))}
      </View>
    </View>
  );
}

const PREVIEW_WORD = 'Zdravo';

/**
 * Yazım sorusu. Önizleme kartı seçimle birlikte değişir: "Kiril" soyut bir
 * kelime olarak kalmasın, kullanıcı ne göreceğini seçmeden önce görsün.
 */
export function ScriptStep({ value, onChange }: { value: ScriptPreference; onChange: (value: ScriptPreference) => void }) {
  const { t } = useLocale();
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const copy = t.onboarding.script;

  const choices: { value: ScriptPreference; title: string; description: string }[] = [
    { value: 'latin', title: copy.latinTitle, description: copy.latinDescription },
    { value: 'cyrillic', title: copy.cyrillicTitle, description: copy.cyrillicDescription },
    { value: 'both', title: copy.bothTitle, description: copy.bothDescription },
  ];

  return (
    <View style={styles.step}>
      <PreviewCard
        word={value === 'cyrillic' ? toCyrillic(PREVIEW_WORD) : PREVIEW_WORD}
        caption={value === 'both' ? toCyrillic(PREVIEW_WORD) : undefined}
      />
      <StepHeader eyebrow={copy.eyebrow} title={copy.title} />
      <View style={styles.choices} accessibilityRole="radiogroup">
        {choices.map((choice) => (
          <OnboardingChoice
            key={choice.value}
            title={choice.title}
            description={choice.description}
            isActive={choice.value === value}
            onPress={() => onChange(choice.value)}
          />
        ))}
      </View>
      <ScriptText style={[textStyles.micro, styles.hint]}>{copy.hint}</ScriptText>
    </View>
  );
}

function createStyles(_colors: Colors) {
  return {
    step: { gap: spacing.sm },
    choices: { gap: spacing.sm, marginVertical: spacing.md },
    hint: { marginTop: spacing.xs },
  };
}
