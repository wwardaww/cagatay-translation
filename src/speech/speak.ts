/**
 * Converts Classical Chagatai Latin transliteration into natural Turkish-compatible
 * spoken phonetics for Web Speech API (`tr-TR`) or custom TTS hooks.
 */
export function chagataiLatinToSpeechText(latin: string): string {
  return latin
    .replace(/ñ|ŋ/gi, 'n')
    .replace(/ḳ|q/gi, 'k')
    .replace(/x|ḫ|ḥ/gi, 'h')
    .replace(/ġ/gi, 'ğ')
    .replace(/ā|â/gi, 'a')
    .replace(/ī|î/gi, 'i')
    .replace(/ū|û/gi, 'u')
    .replace(/ė/gi, 'e')
    .replace(/ʿ|’|'/g, '')
    .trim();
}

export interface SpeechVoiceCandidate {
  lang: string;
  name: string;
}

const TURKISH_NAME_RE = /t[uü]rk|yelda|emel|ahmet/i;
const TURKIC_SIBLING_LANGS = ['az', 'uz', 'kk', 'ky', 'tk'] as const;

/**
 * Selects the best Turkish or Turkic voice from the browser's installed voices.
 * Strictly returns `null` when only non-Turkic (e.g. English) voices exist so
 * Chagatai is NEVER spoken with a misleading English accent.
 */
export function pickTurkicVoice<T extends SpeechVoiceCandidate>(
  voices: ReadonlyArray<T>,
): T | null {
  if (!voices || voices.length === 0) return null;

  const normalizeLang = (lang: string) => lang.toLowerCase().replace(/_/g, '-').trim();

  // 1) Exact tr-TR
  const exactTr = voices.find((v) => normalizeLang(v.lang) === 'tr-tr');
  if (exactTr) return exactTr;

  // 2) Any tr / tr-* locale
  const prefixTr = voices.find((v) => {
    const l = normalizeLang(v.lang);
    return l === 'tr' || l.startsWith('tr-');
  });
  if (prefixTr) return prefixTr;

  // 3) Turkish voice identified by name (e.g. "Yelda", "Emel", "Ahmet", "Turkish")
  const namedTr = voices.find((v) => TURKISH_NAME_RE.test(v.name));
  if (namedTr) return namedTr;

  // 4) Turkic sibling languages (Azerbaijani, Uzbek, Kazakh, Kyrgyz, Turkmen)
  const sibling = voices.find((v) => {
    const l = normalizeLang(v.lang);
    return TURKIC_SIBLING_LANGS.some((code) => l === code || l.startsWith(`${code}-`));
  });
  if (sibling) return sibling;

  return null;
}

export const NO_TURKISH_VOICE_MESSAGE =
  'Tarayıcınızda Türkçe ses paketi yüklü değil. Chrome, Edge veya mobil cihazda Türkçe telaffuzla dinleyebilirsiniz.';

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Waits for `speechSynthesis.getVoices()` to populate (handles Chrome's async
 * `voiceschanged` lifecycle with a bounded timeout).
 */
export function waitForVoices(
  synth: SpeechSynthesis,
  timeoutMs = 450,
): Promise<SpeechSynthesisVoice[]> {
  const immediate = synth.getVoices();
  if (immediate.length > 0) {
    return Promise.resolve(immediate);
  }

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener('voiceschanged', onChanged);
      window.clearTimeout(timer);
      resolve(synth.getVoices());
    };
    const onChanged = () => {
      if (synth.getVoices().length > 0) {
        finish();
      }
    };
    const timer = window.setTimeout(finish, timeoutMs);
    synth.addEventListener('voiceschanged', onChanged);
  });
}

export async function speakChagatai(
  latinText: string,
  callbacks?: SpeakCallbacks,
): Promise<boolean> {
  if (!isSpeechSupported()) {
    callbacks?.onError?.('Tarayıcınız sesli okuma özelliğini desteklemiyor.');
    return false;
  }

  const spoken = chagataiLatinToSpeechText(latinText);
  if (!spoken) {
    callbacks?.onEnd?.();
    return false;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const voices = await waitForVoices(synth, 450);
  const voice = pickTurkicVoice(voices);

  if (!voice) {
    callbacks?.onError?.(NO_TURKISH_VOICE_MESSAGE);
    return false;
  }

  const utterance = new SpeechSynthesisUtterance(spoken);
  utterance.voice = voice;
  utterance.lang = voice.lang || 'tr-TR';
  utterance.rate = 0.88;
  utterance.pitch = 1.0;

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onEnd?.();

  synth.speak(utterance);
  return true;
}
