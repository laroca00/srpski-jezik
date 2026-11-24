import { pickVoice, voiceStatus, type VoiceLike } from '@utils/voicePick';

const v = (identifier: string, language: string, quality = 'Default'): VoiceLike => ({ identifier, language, quality });

describe('pickVoice', () => {
  it('Sırpça varsa Sırpça, Hırvatça olsa da', () => {
    expect(pickVoice([v('hr1', 'hr-HR'), v('sr1', 'sr-RS'), v('en1', 'en-US')])).toEqual({ identifier: 'sr1', language: 'sr-RS', family: 'sr' });
  });

  it('Sırpça yoksa Hırvatça, o da yoksa Boşnakça', () => {
    expect(pickVoice([v('bs1', 'bs-BA'), v('hr1', 'hr-HR')])?.family).toBe('hr');
    expect(pickVoice([v('bs1', 'bs_BA'), v('de1', 'de-DE')])?.family).toBe('bs');
  });

  it('aynı dilde Enhanced kalite ve Latin yazım önce', () => {
    expect(pickVoice([v('a', 'sr-RS'), v('b', 'sr-RS', 'Enhanced')])?.identifier).toBe('b');
    expect(pickVoice([v('cyr', 'sr-Cyrl-RS'), v('lat', 'sr-Latn-RS')])?.identifier).toBe('lat');
  });

  it('başka dilleri yanlışlıkla seçmez (srb değil, "s" ile başlayan diller)', () => {
    expect(pickVoice([v('sv', 'sv-SE'), v('sq', 'sq-AL'), v('sk', 'sk-SK')])).toBeNull();
  });
});

describe('voiceStatus', () => {
  it('boş liste bilinmiyor, uygun ses yoksa none', () => {
    expect(voiceStatus([])).toEqual({ kind: 'unknown' });
    expect(voiceStatus([v('en', 'en-US')])).toEqual({ kind: 'none' });
    expect(voiceStatus([v('sr', 'sr-RS')]).kind).toBe('ok');
  });
});
