import { useThemeColors } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { CaseSection, CaseSentenceRow } from '@components/grammar/CaseParts';
import { DECLENSION_EXAMPLES, DETERMINERS, determinerForm, type AgreementCase, type DeterminerId } from '@data/caseAgreementData';
import { PRONOUNS, type PronounId } from '@data/pronounData';
import { declensionExample } from '@utils/caseAgreement';
import type { Gender } from '@/types/grammar';

/** Bölümde gösterilen zamirler: ono / one / sebe tabloda kalabalık yapar, ayrı modülde (30. ünite) var. */
const SHOWN_PRONOUNS: PronounId[] = ['ja', 'ti', 'on', 'ona', 'mi', 'vi', 'oni'];
const SHOWN_DETERMINERS: DeterminerId[] = ['ovaj', 'taj', 'moj', 'tvoj', 'naš', 'njegov', 'njen'];
const GENDERS: Gender[] = ['m', 'f', 'n'];

/**
 * Her hâl ekranının sonundaki "sıfat ve zamirle" bölümleri: aynı hâlde
 * sıfat + isim (üç cins, eril canlı), işaret / iyelik zamirleri ve şahıs
 * zamirleri. Biçimler kuraldan ya da elle yazılmış tablolardan gelir,
 * burada hiçbiri yazılmaz.
 */
export function CaseAgreementSection({ singularCase }: { singularCase: AgreementCase }) {
  const colors = useThemeColors();
  const { t, language } = useLocale();
  const copy = t.caseAgreementSection;

  const examples = DECLENSION_EXAMPLES.flatMap((example) => declensionExample(example) ?? []);
  const pronounRow = (id: PronounId) => {
    const pronoun = PRONOUNS.find((item) => item.id === id);
    if (!pronoun) return null;
    const forms = pronoun.forms[singularCase];
    return (
      <CaseSentenceRow
        key={id}
        lead={pronoun.nominative}
        sentence={forms.short ? `${forms.long} / ${forms.short}` : forms.long}
        caption={language === 'en' ? pronoun.english : pronoun.turkish}
      />
    );
  };

  return (
    <>
      <CaseSection icon="color-palette-outline" iconColor={colors.brand.primary} title={copy.adjectiveTitle} description={copy.adjectiveDescription[singularCase]}>
        {examples.map((example) => (
          <CaseSentenceRow
            key={example.nominative}
            sentence={example.forms[singularCase]}
            caption={`${example.nominative} (${t.grammar.genderLabel[example.gender]}${example.animate ? `, ${copy.animate}` : ''})`}
          />
        ))}
      </CaseSection>

      <CaseSection icon="hand-right-outline" iconColor={colors.brand.secondary} title={copy.determinersTitle} description={copy.determinersDescription}>
        {SHOWN_DETERMINERS.map((id) => {
          const determiner = DETERMINERS.find((item) => item.id === id);
          if (!determiner) return null;
          return (
            <CaseSentenceRow
              key={id}
              lead={id}
              sentence={GENDERS.map((gender) => determinerForm(id, gender, singularCase)).join(' / ')}
              caption={language === 'en' ? determiner.english : determiner.turkish}
            />
          );
        })}
      </CaseSection>

      <CaseSection icon="person-outline" iconColor={colors.accent.slateBlue} title={copy.pronounsTitle} description={copy.pronounsDescription[singularCase]}>
        {SHOWN_PRONOUNS.map(pronounRow)}
      </CaseSection>
    </>
  );
}
