/**
 * 100% browser-side offline ONNX VITS / Piper multi-Turkic TTS engine.
 *
 * - Lazy-imports `onnxruntime-web/wasm` only when speech synthesis is triggered.
 * - Caches lossless FP32 ONNX models (Piper DFKI ~60.3 MB, MMS VITS ~109.0 MB)
 *   in the browser Cache API (zero local file downloads to the Downloads folder).
 * - Provides language-pair-specific voice groups for Chagatai (`tr-chg`),
 *   Ottoman Turkish (`tr-ota`), and Old Turkic / Göktürk (`tr-otk`).
 * - Includes authentic `espeak-ng -v tr` IPA G2P for Piper DFKI Turkish voice
 *   plus native script/phonology adapters for all 8 MMS Turkic dialect models.
 */

import type { LanguagePairId } from './types';

export type TtsVoiceId =
  | 'uzb'
  | 'azj'
  | 'tahmaz'
  | 'crh'
  | 'uig'
  | 'tur_dfki'
  | 'azb'
  | 'gag'
  | 'tuk'
  | 'alt'
  | 'kjh'
  | 'sah'
  | 'kir'
  | 'kaz';

export type TtsEngineKind = 'mms' | 'piper';

export interface TtsVoiceMeta {
  id: TtsVoiceId;
  label: string;
  modelName: string;
  sizeBytes: number;
  sizeLabel: string;
  scriptLabel: string;
  engine: TtsEngineKind;
}

export type TtsVoiceSpec = TtsVoiceMeta;

export interface PiperInferenceConfig {
  noise_scale?: number;
  length_scale?: number;
  noise_w?: number;
  phoneme_silence?: Record<string, number>;
}

export interface VitsVocabData {
  engine?: TtsEngineKind;
  vocab?: Record<string, number>;
  phoneme_id_map?: Record<string, number[]>;
  inference?: PiperInferenceConfig;
  add_blank?: boolean;
  sampling_rate?: number;
  pad_id?: number;
}

export interface VitsTokenizedInput {
  ids: number[];
  inputIds: BigInt64Array;
  attentionMask: BigInt64Array;
}

export interface PiperTokenizedInput {
  ids: number[];
  input: BigInt64Array;
  inputLengths: BigInt64Array;
}

export interface PiperSentenceChunk {
  text: string;
  pauseMs: number;
}

export type DownloadProgressCallback = (
  percent: number,
  loadedBytes: number,
  totalBytes: number,
) => void;

export interface OnnxSpeakOptions {
  baseUrl?: string;
  ortWasmPath?: string;
  /** Optional Arabic-script rendering (used natively by South Azerbaijani `azb`) */
  arabic?: string;
  onSynthesizing?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export const ONNX_TTS_CACHE_NAME = 'cagatay-sama-onnx-tts-v2';
export const DEFAULT_TTS_VOICE: TtsVoiceId = 'uzb';
export const DEFAULT_TTS_VOICE_ID: TtsVoiceId = DEFAULT_TTS_VOICE;

/** Complete registry of all 14 offline Turkic ONNX voices */
export const TTS_VOICES: readonly TtsVoiceMeta[] = [
  {
    id: 'uzb',
    label: 'Özbekçe',
    modelName: 'facebook/mms-tts-uzb-script_cyrillic',
    sizeBytes: 114_299_891,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Özbek Kiril',
    engine: 'mms',
  },
  {
    id: 'azj',
    label: 'Azerbaycanca',
    modelName: 'facebook/mms-tts-azj-script_latin',
    sizeBytes: 114_297_587,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Azerbaycan Latin',
    engine: 'mms',
  },
  {
    id: 'tahmaz',
    label: 'Tahmazca',
    modelName: 'tahmaz/mms-tts-azerbaijani-finetuned',
    sizeBytes: 114_297_587,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Azerbaycan Latin (ince ayar)',
    engine: 'mms',
  },
  {
    id: 'crh',
    label: 'Kırım Tatarcası',
    modelName: 'facebook/mms-tts-crh',
    sizeBytes: 114_299_123,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Kırım Tatar Kiril',
    engine: 'mms',
  },
  {
    id: 'uig',
    label: 'Uygurca',
    modelName: 'facebook/mms-tts-uig-script_arabic',
    sizeBytes: 114_296_819,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Modern Uygur',
    engine: 'mms',
  },
  {
    id: 'tur_dfki',
    label: 'Türkçe',
    modelName: 'rhasspy/piper-voices (tr_TR-dfki-medium)',
    sizeBytes: 63_201_294,
    sizeLabel: '60.3 MB',
    scriptLabel: 'Türkiye Türkçesi',
    engine: 'piper',
  },
  {
    id: 'azb',
    label: 'Tebriz Türkçesi',
    modelName: 'facebook/mms-tts-azb',
    sizeBytes: 114_295_283,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Güney Azerbaycan',
    engine: 'mms',
  },
  {
    id: 'gag',
    label: 'Gagauzca',
    modelName: 'facebook/mms-tts-gag-script_latin',
    sizeBytes: 114_294_515,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Gagauz Latin',
    engine: 'mms',
  },
  {
    id: 'tuk',
    label: 'Türkmence',
    modelName: 'facebook/mms-tts-tuk-script_latin',
    sizeBytes: 114_292_979,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Türkmen Latin',
    engine: 'mms',
  },
  {
    id: 'alt',
    label: 'Altayca',
    modelName: 'facebook/mms-tts-alt',
    sizeBytes: 114_300_659,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Altay Kiril',
    engine: 'mms',
  },
  {
    id: 'kjh',
    label: 'Hakasça',
    modelName: 'facebook/mms-tts-kjh',
    sizeBytes: 114_300_659,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Hakas Kiril',
    engine: 'mms',
  },
  {
    id: 'sah',
    label: 'Saha / Yakutça',
    modelName: 'facebook/mms-tts-sah',
    sizeBytes: 114_299_123,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Saha Kiril',
    engine: 'mms',
  },
  {
    id: 'kir',
    label: 'Kırgızca',
    modelName: 'facebook/mms-tts-kir',
    sizeBytes: 114_294_515,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Kırgız Kiril',
    engine: 'mms',
  },
  {
    id: 'kaz',
    label: 'Kazakça',
    modelName: 'facebook/mms-tts-kaz',
    sizeBytes: 114_298_355,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Kazak Kiril',
    engine: 'mms',
  },
] as const;

const VOICE_BY_ID: Readonly<Record<TtsVoiceId, TtsVoiceMeta>> = {
  uzb: TTS_VOICES[0],
  azj: TTS_VOICES[1],
  tahmaz: TTS_VOICES[2],
  crh: TTS_VOICES[3],
  uig: TTS_VOICES[4],
  tur_dfki: TTS_VOICES[5],
  azb: TTS_VOICES[6],
  gag: TTS_VOICES[7],
  tuk: TTS_VOICES[8],
  alt: TTS_VOICES[9],
  kjh: TTS_VOICES[10],
  sah: TTS_VOICES[11],
  kir: TTS_VOICES[12],
  kaz: TTS_VOICES[13],
};

/** Ordered voice groups tailored to each historical Turkic language pair */
export const TTS_VOICE_GROUPS: Readonly<Record<LanguagePairId, readonly TtsVoiceId[]>> = {
  'tr-chg': ['uzb', 'azj', 'tahmaz', 'crh', 'uig'],
  'tr-ota': ['tur_dfki', 'azj', 'azb', 'gag', 'tuk', 'crh'],
  'tr-otk': ['tur_dfki', 'alt', 'kjh', 'sah', 'kir', 'kaz', 'uzb', 'uig'],
} as const;

export function getVoicesForPair(pair: LanguagePairId): TtsVoiceMeta[] {
  const ids = TTS_VOICE_GROUPS[pair] ?? TTS_VOICE_GROUPS['tr-chg'];
  return ids.map((id) => VOICE_BY_ID[id]);
}

export function getDefaultVoiceForPair(pair: LanguagePairId): TtsVoiceId {
  const ids = TTS_VOICE_GROUPS[pair] ?? TTS_VOICE_GROUPS['tr-chg'];
  return ids[0];
}

export function createEmptyCachedVoicesMap(): Record<TtsVoiceId, boolean> {
  return {
    uzb: false,
    azj: false,
    tahmaz: false,
    crh: false,
    uig: false,
    tur_dfki: false,
    azb: false,
    gag: false,
    tuk: false,
    alt: false,
    kjh: false,
    sah: false,
    kir: false,
    kaz: false,
  };
}

export function isTtsVoiceId(value: string | null | undefined): value is TtsVoiceId {
  return (
    value === 'uzb' ||
    value === 'azj' ||
    value === 'tahmaz' ||
    value === 'crh' ||
    value === 'uig' ||
    value === 'tur_dfki' ||
    value === 'azb' ||
    value === 'gag' ||
    value === 'tuk' ||
    value === 'alt' ||
    value === 'kjh' ||
    value === 'sah' ||
    value === 'kir' ||
    value === 'kaz'
  );
}

export function getTtsVoiceMeta(voiceId: TtsVoiceId): TtsVoiceMeta {
  return VOICE_BY_ID[voiceId] ?? TTS_VOICES[0];
}

// Allowed character sets matching each exported MMS model's vocab.json
const UZB_ALLOWED = new Set(
  'абвгдеёжзийклмнопрстуфхчшъьэюяўқғҳ '.split(''),
);

const AZ_ALLOWED = new Set(
  'abcçdeəfgğhxıijkqlmnoöprsştuüvyz -'.split(''),
);

const CRH_ALLOWED = new Set(
  'абвгдеёжзийклмнопрстуфхцчшъыьэюя -'.split(''),
);

const UIG_ALLOWED = new Set([
  ' ',
  '-',
  'ئ',
  'ا',
  'ب',
  'ت',
  'ج',
  'خ',
  'د',
  'ر',
  'ز',
  'س',
  'ش',
  'غ',
  'ف',
  'ق',
  'ك',
  'ل',
  'م',
  'ن',
  'و',
  'ى',
  'ي',
  'پ',
  'چ',
  'ڭ',
  'گ',
  'ھ',
  'ۆ',
  'ۇ',
  'ۈ',
  'ۋ',
  'ې',
  'ە',
]);

const AZB_ALLOWED = new Set([
  ' ',
  '-',
  '_',
  'آ',
  'أ',
  'ؤ',
  'ئ',
  'ا',
  'ب',
  'پ',
  'ت',
  'ث',
  'ج',
  'چ',
  'ح',
  'خ',
  'د',
  'ذ',
  'ر',
  'ز',
  'ژ',
  'س',
  'ش',
  'ص',
  'ض',
  'ط',
  'ظ',
  'ع',
  'غ',
  'ف',
  'ق',
  'ک',
  'گ',
  'ل',
  'م',
  'ن',
  'ه',
  'و',
  'ی',
]);

const GAG_ALLOWED = new Set(
  "abcçdefghıijklmnoöprsştuüvyzäêţ'-– ".split(''),
);

const TUK_ALLOWED = new Set(
  "abçdefghijklmnňoöprsştuüwyýzäž'-– ".split(''),
);

const ALT_ALLOWED = new Set(
  'абвгдежзийклмнҥоӧпрстуӱфхцчшыьэюяј-– '.split(''),
);

const KJH_ALLOWED = new Set(
  'абвгғдеёзиійклмнңоӧпрстуӱфхцчҷшыьэюя-– '.split(''),
);

const SAH_ALLOWED = new Set(
  'абвгҕдежзийклмнҥоөпрстуүфхһцчшыьэюя-– '.split(''),
);

const KIR_ALLOWED = new Set(
  'абвгдеёжзийклмнңоөпрстуүфхцчшыьэюя-– '.split(''),
);

const KAZ_ALLOWED = new Set(
  'аәбвгғдежзийкқлмнңоөпрстуұүфхһцшщыіьэюя-— '.split(''),
);

const LATIN_VOWELS = new Set(['a', 'e', 'ė', 'i', 'ı', 'o', 'ö', 'u', 'ü']);
const TR_VOWELS = new Set(['a', 'â', 'e', 'ı', 'i', 'î', 'o', 'ö', 'u', 'û', 'ü']);
const TR_FRONT_VOWELS = new Set(['e', 'i', 'î', 'ö', 'ü']);
const TR_BACK_VOWELS = new Set(['a', 'ı', 'o', 'u', 'û']);
const TR_LIQUID_NASAL = new Set(['l', 'r', 'm', 'n']);

function normalizeTurkishLower(input: string): string {
  return input
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase();
}

function adaptToUzbekCyrillic(latinText: string): string {
  const lowered = normalizeTurkishLower(latinText)
    .replace(/[āâä]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ė/g, 'e')
    .replace(/ḥ/g, 'h')
    .replace(/w/g, 'v')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"\-–—]/g, ' ');

  const words = lowered.split(/\s+/).filter(Boolean);
  const convertedWords: string[] = [];

  for (const word of words) {
    let out = '';
    for (let i = 0; i < word.length; i += 1) {
      const ch = word[i];
      const next = word[i + 1] ?? '';

      if (ch === 'y') {
        if (next === 'a') {
          out += 'я';
          i += 1;
          continue;
        }
        if (next === 'o') {
          out += 'ё';
          i += 1;
          continue;
        }
        if (next === 'u' || next === 'ü') {
          out += 'ю';
          i += 1;
          continue;
        }
        if (next === 'e') {
          out += 'е';
          i += 1;
          continue;
        }
        out += 'й';
        continue;
      }

      switch (ch) {
        case 'ñ':
        case 'ŋ':
          out += 'нг';
          break;
        case 'ḫ':
        case 'x':
          out += 'х';
          break;
        case 'ġ':
        case 'ğ':
          out += 'ғ';
          break;
        case 'ḳ':
        case 'q':
          out += 'қ';
          break;
        case 'h':
          out += 'ҳ';
          break;
        case 'ç':
          out += 'ч';
          break;
        case 'ş':
          out += 'ш';
          break;
        case 'c':
        case 'j':
          out += 'ж';
          break;
        case 'ö':
          out += 'ў';
          break;
        case 'ü':
        case 'u':
          out += 'у';
          break;
        case 'e':
          out += i === 0 ? 'э' : 'е';
          break;
        case 'a':
          out += 'а';
          break;
        case 'b':
          out += 'б';
          break;
        case 'd':
          out += 'д';
          break;
        case 'f':
          out += 'ф';
          break;
        case 'g':
          out += 'г';
          break;
        case 'ı':
        case 'i':
          out += 'и';
          break;
        case 'k':
          out += 'к';
          break;
        case 'l':
          out += 'л';
          break;
        case 'm':
          out += 'м';
          break;
        case 'n':
          out += 'н';
          break;
        case 'o':
          out += 'о';
          break;
        case 'p':
          out += 'п';
          break;
        case 'r':
          out += 'р';
          break;
        case 's':
          out += 'с';
          break;
        case 't':
          out += 'т';
          break;
        case 'v':
          out += 'в';
          break;
        case 'z':
          out += 'з';
          break;
        default:
          break;
      }
    }

    let filteredWord = '';
    for (const ch of out) {
      if (UZB_ALLOWED.has(ch)) {
        filteredWord += ch;
      }
    }
    if (filteredWord.length > 0) {
      convertedWords.push(filteredWord);
    }
  }

  return convertedWords.join(' ').trim();
}

function adaptToAzerbaijaniLatin(latinText: string): string {
  // Preserve closed ė as Azerbaijani "e" while mapping open "e" to natural "ə"
  const CLOSED_E_SENTINEL = '\uE001';
  const lowered = normalizeTurkishLower(latinText)
    .replace(/ė/g, CLOSED_E_SENTINEL)
    .replace(/[ñŋ]/g, 'n')
    .replace(/ḳ/g, 'q')
    .replace(/ġ/g, 'ğ')
    .replace(/ḫ/g, 'x')
    .replace(/ḥ/g, 'h')
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ä/g, 'ə')
    .replace(/e/g, 'ə')
    .replace(new RegExp(CLOSED_E_SENTINEL, 'g'), 'e')
    .replace(/w/g, 'v')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  let filtered = '';
  for (const ch of lowered) {
    if (AZ_ALLOWED.has(ch)) {
      filtered += ch;
    }
  }
  return filtered.replace(/\s+/g, ' ').trim();
}

function adaptToCrimeanTatarCyrillic(latinText: string): string {
  const lowered = normalizeTurkishLower(latinText)
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/[ėä]/g, 'e')
    .replace(/ḥ/g, 'h')
    .replace(/w/g, 'v')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  let out = '';
  for (let i = 0; i < lowered.length; i += 1) {
    const ch = lowered[i];
    const next = lowered[i + 1] ?? '';

    if (ch === 'y') {
      if (next === 'a') {
        out += 'я';
        i += 1;
        continue;
      }
      if (next === 'u' || next === 'ü') {
        out += 'ю';
        i += 1;
        continue;
      }
      if (next === 'e') {
        out += 'е';
        i += 1;
        continue;
      }
      if (next === 'o' || next === 'ö') {
        out += 'ё';
        i += 1;
        continue;
      }
      out += 'й';
      continue;
    }

    switch (ch) {
      case 'ñ':
      case 'ŋ':
        out += 'нъ';
        break;
      case 'ḳ':
      case 'q':
        out += 'къ';
        break;
      case 'ġ':
      case 'ğ':
        out += 'гъ';
        break;
      case 'ḫ':
      case 'x':
      case 'h':
        out += 'х';
        break;
      case 'c':
        out += 'дж';
        break;
      case 'ç':
        out += 'ч';
        break;
      case 'ş':
        out += 'ш';
        break;
      case 'j':
        out += 'ж';
        break;
      case 'a':
        out += 'а';
        break;
      case 'b':
        out += 'б';
        break;
      case 'd':
        out += 'д';
        break;
      case 'e':
        out += 'е';
        break;
      case 'f':
        out += 'ф';
        break;
      case 'g':
        out += 'г';
        break;
      case 'i':
        out += 'и';
        break;
      case 'ı':
        out += 'ы';
        break;
      case 'k':
        out += 'к';
        break;
      case 'l':
        out += 'л';
        break;
      case 'm':
        out += 'м';
        break;
      case 'n':
        out += 'н';
        break;
      case 'o':
        out += 'о';
        break;
      case 'ö':
        out += 'ё';
        break;
      case 'p':
        out += 'п';
        break;
      case 'r':
        out += 'р';
        break;
      case 's':
        out += 'с';
        break;
      case 't':
        out += 'т';
        break;
      case 'u':
        out += 'у';
        break;
      case 'ü':
        out += 'ю';
        break;
      case 'v':
        out += 'в';
        break;
      case 'z':
        out += 'з';
        break;
      case ' ':
      case '-':
        out += ch;
        break;
      default:
        break;
    }
  }

  let filtered = '';
  for (const ch of out) {
    if (CRH_ALLOWED.has(ch)) {
      filtered += ch;
    }
  }
  return filtered.replace(/\s+/g, ' ').trim();
}

const UIG_CHAR_MAP: Readonly<Record<string, string>> = {
  a: 'ا',
  e: 'ە',
  ė: 'ې',
  i: 'ى',
  ı: 'ى',
  o: 'و',
  ö: 'ۆ',
  u: 'ۇ',
  ü: 'ۈ',
  ñ: 'ڭ',
  ŋ: 'ڭ',
  ḳ: 'ق',
  q: 'ق',
  ġ: 'غ',
  ğ: 'غ',
  ḫ: 'خ',
  x: 'خ',
  h: 'ھ',
  ç: 'چ',
  ş: 'ش',
  p: 'پ',
  g: 'گ',
  k: 'ك',
  v: 'ۋ',
  w: 'ۋ',
  y: 'ي',
  b: 'ب',
  t: 'ت',
  c: 'ج',
  j: 'ج',
  d: 'د',
  r: 'ر',
  z: 'ز',
  s: 'س',
  f: 'ف',
  l: 'ل',
  m: 'م',
  n: 'ن',
  '-': '-',
};

function adaptToUyghurArabic(latinText: string): string {
  const lowered = normalizeTurkishLower(latinText)
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ä/g, 'e')
    .replace(/ḥ/g, 'h')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  const words = lowered.split(/\s+/).filter(Boolean);
  const convertedWords: string[] = [];

  for (const word of words) {
    let out = '';
    let prevWasVowel = false;

    for (let i = 0; i < word.length; i += 1) {
      const ch = word[i];
      const mapped = UIG_CHAR_MAP[ch];
      if (!mapped) continue;

      const isVowel = LATIN_VOWELS.has(ch);
      if (isVowel && (out.length === 0 || prevWasVowel)) {
        out += 'ئ';
      }
      out += mapped;
      prevWasVowel = isVowel;
    }

    let filteredWord = '';
    for (const ch of out) {
      if (UIG_ALLOWED.has(ch)) {
        filteredWord += ch;
      }
    }
    if (filteredWord.length > 0) {
      convertedWords.push(filteredWord);
    }
  }

  return convertedWords.join(' ').trim();
}

const AZB_LATIN_MAP: Readonly<Record<string, string>> = {
  a: 'ا',
  e: 'ه',
  ė: 'ه',
  i: 'ی',
  ı: 'ی',
  o: 'و',
  ö: 'و',
  u: 'و',
  ü: 'و',
  b: 'ب',
  p: 'پ',
  t: 'ت',
  c: 'ج',
  ç: 'چ',
  h: 'ه',
  ḫ: 'خ',
  x: 'خ',
  d: 'د',
  r: 'ر',
  z: 'ز',
  j: 'ژ',
  s: 'س',
  ş: 'ش',
  ġ: 'غ',
  ğ: 'غ',
  f: 'ف',
  ḳ: 'ق',
  q: 'ق',
  k: 'ک',
  g: 'گ',
  l: 'ل',
  m: 'م',
  n: 'ن',
  ñ: 'نگ',
  ŋ: 'نگ',
  v: 'و',
  w: 'و',
  y: 'ی',
  '-': '-',
};

function cleanSouthAzerbaijaniArabic(arabicText: string): string {
  const normalized = arabicText
    .replace(/\u200c|\u200d|\u0640/g, '') // strip ZWNJ, ZWJ, tatweel
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip Arabic diacritics / hareke
    .replace(/ك/g, 'ک')
    .replace(/[يى]/g, 'ی')
    .replace(/[ةۀ]/g, 'ه')
    .replace(/إ/g, 'ا')
    .replace(/ڭ/g, 'نگ')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  let filtered = '';
  for (const ch of normalized) {
    if (AZB_ALLOWED.has(ch)) {
      filtered += ch;
    }
  }
  return filtered.replace(/\s+/g, ' ').trim();
}

function adaptToSouthAzerbaijaniArabic(latinText: string, arabicText?: string): string {
  if (arabicText && /[\u0600-\u06FF]/.test(arabicText)) {
    const cleaned = cleanSouthAzerbaijaniArabic(arabicText);
    if (cleaned.length > 0) return cleaned;
  }

  const lowered = normalizeTurkishLower(latinText)
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ä/g, 'e')
    .replace(/ḥ/g, 'ح')
    .replace(/ṣ/g, 'ص')
    .replace(/ṭ/g, 'ط')
    .replace(/[żẓẕ]/g, 'ز')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  const words = lowered.split(/\s+/).filter(Boolean);
  const convertedWords: string[] = [];

  for (const word of words) {
    let out = '';
    for (let i = 0; i < word.length; i += 1) {
      const ch = word[i];
      if (i === 0 && ch === 'a') {
        out += 'آ';
        continue;
      }
      if (i === 0 && (ch === 'e' || ch === 'ė')) {
        out += 'ا';
        continue;
      }
      if (i === 0 && (ch === 'o' || ch === 'ö' || ch === 'u' || ch === 'ü')) {
        out += 'او';
        continue;
      }
      if (i === 0 && (ch === 'i' || ch === 'ı')) {
        out += 'ای';
        continue;
      }
      if (ch === 'ح' || ch === 'ص' || ch === 'ط') {
        out += ch;
        continue;
      }
      const mapped = AZB_LATIN_MAP[ch];
      if (mapped) {
        out += mapped;
      }
    }

    let filteredWord = '';
    for (const ch of out) {
      if (AZB_ALLOWED.has(ch)) {
        filteredWord += ch;
      }
    }
    if (filteredWord.length > 0) {
      convertedWords.push(filteredWord);
    }
  }

  return convertedWords.join(' ').trim();
}

function adaptToGagauzLatin(latinText: string): string {
  const lowered = normalizeTurkishLower(latinText)
    .replace(/[ñŋ]/g, 'n')
    .replace(/[ḫxḥ]/g, 'h')
    .replace(/[ḳq]/g, 'k')
    .replace(/ġ/g, 'g')
    // Gagauz drops Turkish soft-g (lengthening preceding vowel before consonant)
    .replace(/([aeıioöuü])ğ(?![aeıioöuü])/g, '$1$1')
    .replace(/ğ/g, '')
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ė/g, 'e')
    .replace(/w/g, 'v')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  let filtered = '';
  for (const ch of lowered) {
    if (GAG_ALLOWED.has(ch)) {
      filtered += ch;
    }
  }
  return filtered.replace(/\s+/g, ' ').trim();
}

function adaptToTurkmenLatin(latinText: string): string {
  const Y_SENTINEL = '\uE002';
  const J_SENTINEL = '\uE003';
  const lowered = normalizeTurkishLower(latinText)
    .replace(/y/g, Y_SENTINEL)
    .replace(/j/g, J_SENTINEL)
    .replace(/ı/g, 'y')
    .replace(/c/g, 'j')
    .replace(/v/g, 'w')
    .replace(/[ñŋ]/g, 'ň')
    .replace(/[ġğ]/g, 'g')
    .replace(/[ḳq]/g, 'k')
    .replace(/[ḫxḥ]/g, 'h')
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ė/g, 'e')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(new RegExp(Y_SENTINEL, 'g'), 'ý')
    .replace(new RegExp(J_SENTINEL, 'g'), 'ž')
    .replace(/[ʿʾ’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  let filtered = '';
  for (const ch of lowered) {
    if (TUK_ALLOWED.has(ch)) {
      filtered += ch;
    }
  }
  return filtered.replace(/\s+/g, ' ').trim();
}

interface SiberianCyrillicSpec {
  allowed: ReadonlySet<string>;
  ö: string;
  ü: string;
  u: string;
  ñ: string;
  gBack: string;
  kBack: string;
  h: string;
  hBack: string;
  c: string;
  ç: string;
  j: string;
  i: string;
  ä: string;
  initialE: string;
  medialE: string;
  allowYo: boolean;
}

function adaptToSiberianCyrillic(latinText: string, spec: SiberianCyrillicSpec): string {
  const lowered = normalizeTurkishLower(latinText)
    .replace(/[āâ]/g, 'a')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ė/g, 'e')
    .replace(/w/g, 'v')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/[,;:.!?،؛؟()[\]«»"]/g, ' ');

  const words = lowered.split(/\s+/).filter(Boolean);
  const convertedWords: string[] = [];

  for (const word of words) {
    let out = '';
    for (let i = 0; i < word.length; i += 1) {
      const ch = word[i];
      const next = word[i + 1] ?? '';

      if (ch === 'y') {
        if (next === 'a') {
          out += 'я';
          i += 1;
          continue;
        }
        if (spec.allowYo && next === 'o') {
          out += 'ё';
          i += 1;
          continue;
        }
        if (next === 'u') {
          out += 'ю';
          i += 1;
          continue;
        }
        out += 'й';
        continue;
      }

      switch (ch) {
        case 'a':
          out += 'а';
          break;
        case 'ä':
          out += spec.ä;
          break;
        case 'b':
          out += 'б';
          break;
        case 'c':
          out += spec.c;
          break;
        case 'ç':
          out += spec.ç;
          break;
        case 'd':
          out += 'д';
          break;
        case 'e':
          out += i === 0 ? spec.initialE : spec.medialE;
          break;
        case 'f':
          out += 'ф';
          break;
        case 'g':
          out += 'г';
          break;
        case 'ğ':
        case 'ġ':
          out += spec.gBack;
          break;
        case 'h':
        case 'ḥ':
          out += spec.h;
          break;
        case 'ḫ':
        case 'x':
          out += spec.hBack;
          break;
        case 'ı':
          out += 'ы';
          break;
        case 'i':
          out += spec.i;
          break;
        case 'j':
          out += spec.j;
          break;
        case 'k':
          out += 'к';
          break;
        case 'q':
        case 'ḳ':
          out += spec.kBack;
          break;
        case 'l':
          out += 'л';
          break;
        case 'm':
          out += 'м';
          break;
        case 'n':
          out += 'н';
          break;
        case 'ñ':
        case 'ŋ':
          out += spec.ñ;
          break;
        case 'o':
          out += 'о';
          break;
        case 'ö':
          out += spec.ö;
          break;
        case 'p':
          out += 'п';
          break;
        case 'r':
          out += 'р';
          break;
        case 's':
          out += 'с';
          break;
        case 'ş':
          out += 'ш';
          break;
        case 't':
          out += 'т';
          break;
        case 'u':
          out += spec.u;
          break;
        case 'ü':
          out += spec.ü;
          break;
        case 'v':
          out += 'в';
          break;
        case 'z':
          out += 'з';
          break;
        case '-':
          out += '-';
          break;
        default:
          break;
      }
    }

    let filteredWord = '';
    for (const ch of out) {
      if (spec.allowed.has(ch)) {
        filteredWord += ch;
      }
    }
    if (filteredWord.length > 0) {
      convertedWords.push(filteredWord);
    }
  }

  return convertedWords.join(' ').trim();
}

const ALT_SPEC: SiberianCyrillicSpec = {
  allowed: ALT_ALLOWED,
  ö: 'ӧ',
  ü: 'ӱ',
  u: 'у',
  ñ: 'ҥ',
  gBack: 'г',
  kBack: 'к',
  h: 'х',
  hBack: 'х',
  c: 'ј',
  ç: 'ч',
  j: 'ж',
  i: 'и',
  ä: 'э',
  initialE: 'э',
  medialE: 'е',
  allowYo: false,
};

const KJH_SPEC: SiberianCyrillicSpec = {
  allowed: KJH_ALLOWED,
  ö: 'ӧ',
  ü: 'ӱ',
  u: 'у',
  ñ: 'ң',
  gBack: 'ғ',
  kBack: 'к',
  h: 'х',
  hBack: 'х',
  c: 'ҷ',
  ç: 'ч',
  j: 'ҷ',
  i: 'і',
  ä: 'е',
  initialE: 'э',
  medialE: 'е',
  allowYo: true,
};

const SAH_SPEC: SiberianCyrillicSpec = {
  allowed: SAH_ALLOWED,
  ö: 'ө',
  ü: 'ү',
  u: 'у',
  ñ: 'ҥ',
  gBack: 'ҕ',
  kBack: 'к',
  h: 'һ',
  hBack: 'х',
  c: 'дь',
  ç: 'ч',
  j: 'ж',
  i: 'и',
  ä: 'э',
  initialE: 'э',
  medialE: 'э',
  allowYo: false,
};

const KIR_SPEC: SiberianCyrillicSpec = {
  allowed: KIR_ALLOWED,
  ö: 'ө',
  ü: 'ү',
  u: 'у',
  ñ: 'ң',
  gBack: 'г',
  kBack: 'к',
  h: 'х',
  hBack: 'х',
  c: 'ж',
  ç: 'ч',
  j: 'ж',
  i: 'и',
  ä: 'е',
  initialE: 'э',
  medialE: 'е',
  allowYo: true,
};

const KAZ_SPEC: SiberianCyrillicSpec = {
  allowed: KAZ_ALLOWED,
  ö: 'ө',
  ü: 'ү',
  u: 'ұ',
  ñ: 'ң',
  gBack: 'ғ',
  kBack: 'қ',
  h: 'һ',
  hBack: 'х',
  c: 'ж',
  ç: 'ш',
  j: 'ж',
  i: 'і',
  ä: 'ә',
  initialE: 'е',
  medialE: 'е',
  allowYo: false,
};

// ---------------------------------------------------------------------------
// Piper DFKI Turkish (`tur_dfki`) — authentic `espeak-ng -v tr` IPA G2P
// ---------------------------------------------------------------------------

/**
 * Splits multi-sentence text ONLY on `.`, `?`, `!`, `;` — NEVER on comma (`,`)!
 * Commas remain inside the clause so Piper uses its natural `,` phoneme prosody.
 */
export function splitPiperSentences(text: string): PiperSentenceChunk[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const rawParts: PiperSentenceChunk[] = [];
  let buffer = '';

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    buffer += ch;

    if (ch === ';' || ch === '.' || ch === '?' || ch === '!') {
      const piece = buffer.trim();
      if (piece) {
        rawParts.push({
          text: piece,
          pauseMs: ch === ';' ? 280 : 360,
        });
      }
      buffer = '';
    }
  }

  const tail = buffer.trim();
  if (tail) {
    rawParts.push({ text: tail, pauseMs: 0 });
  }

  if (rawParts.length > 0) {
    rawParts[rawParts.length - 1] = {
      ...rawParts[rawParts.length - 1],
      pauseMs: 0,
    };
  }

  return rawParts;
}

function syllabifyTurkishWord(word: string): string[] {
  const vowelIndices: number[] = [];
  for (let i = 0; i < word.length; i += 1) {
    if (TR_VOWELS.has(word[i])) {
      vowelIndices.push(i);
    }
  }
  if (vowelIndices.length <= 1) return [word];

  const syllables: string[] = [];
  let start = 0;
  for (let v = 0; v < vowelIndices.length - 1; v += 1) {
    const currV = vowelIndices[v];
    const nextV = vowelIndices[v + 1];
    const consCount = nextV - currV - 1;
    // Turkish rule: 0 consonants -> V|V; 1+ consonants -> last consonant starts next syllable
    const splitAt = consCount === 0 ? nextV : nextV - 1;
    syllables.push(word.slice(start, splitAt));
    start = splitAt;
  }
  syllables.push(word.slice(start));
  return syllables.filter(Boolean);
}

function findNearestVowelType(word: string, pos: number): 'front' | 'back' {
  // Check right first (onset consonant harmonizes with its own nucleus), then left
  for (let i = pos + 1; i < word.length; i += 1) {
    const ch = word[i];
    if (ch === 'â') return 'front';
    if (TR_FRONT_VOWELS.has(ch)) return 'front';
    if (TR_BACK_VOWELS.has(ch)) return 'back';
  }
  for (let i = pos - 1; i >= 0; i -= 1) {
    const ch = word[i];
    if (ch === 'â') return 'front';
    if (TR_FRONT_VOWELS.has(ch)) return 'front';
    if (TR_BACK_VOWELS.has(ch)) return 'back';
  }
  return 'back';
}

function turkishWordToPiperIpa(rawWord: string): string {
  const word = rawWord.replace(/[^a-zçğıiöşüâîû]/g, '');
  if (!word) return '';

  const syllables = syllabifyTurkishWord(word);
  const stressIdx = syllables.length - 1;

  let offset = 0;
  let ipa = '';

  for (let sIdx = 0; sIdx < syllables.length; sIdx += 1) {
    const syl = syllables[sIdx];
    const isFinal = sIdx === syllables.length - 1;

    // Locate vowel nucleus inside this syllable
    let vowelPosInSyl = -1;
    for (let i = 0; i < syl.length; i += 1) {
      if (TR_VOWELS.has(syl[i])) {
        vowelPosInSyl = i;
        break;
      }
    }

    const coda = vowelPosInSyl >= 0 ? syl.slice(vowelPosInSyl + 1) : '';
    const effectiveCoda = coda.replace(/ğ/g, '');
    const isClosed = effectiveCoda.length > 0;
    const codaStartsLiquidNasal = effectiveCoda.length > 0 && TR_LIQUID_NASAL.has(effectiveCoda[0]);

    if (sIdx === stressIdx && word.length > 1) {
      ipa += 'ˈ';
    }

    for (let i = 0; i < syl.length; i += 1) {
      const ch = syl[i];
      const absPos = offset + i;
      const prevChar = absPos > 0 ? word[absPos - 1] : '';
      const nextChar = absPos + 1 < word.length ? word[absPos + 1] : '';

      switch (ch) {
        case 'a':
          ipa += 'a';
          break;
        case 'â':
          ipa += 'aː';
          break;
        case 'ı':
          ipa += 'ɯ';
          break;
        case 'i':
          ipa += isClosed || isFinal ? 'ɪ' : 'i';
          break;
        case 'î':
          ipa += 'iː';
          break;
        case 'e':
          if (isClosed) {
            ipa += codaStartsLiquidNasal ? 'æ' : 'ɛ';
          } else {
            ipa += 'e';
          }
          break;
        case 'o':
          ipa += isClosed ? 'ɔ' : 'o';
          break;
        case 'ö':
          // Authentic espeak-ng -v tr uses œ (NEVER ø!)
          ipa += 'œ';
          break;
        case 'u':
          ipa += isClosed || isFinal ? 'ʊ' : 'u';
          break;
        case 'û':
          ipa += 'uː';
          break;
        case 'ü':
          ipa += isClosed || isFinal ? 'ø' : 'y';
          break;
        case 'ğ':
          if (absPos > 0 && TR_VOWELS.has(prevChar)) {
            ipa += 'ː';
          }
          break;
        case 'c':
          ipa += 'dʒ';
          break;
        case 'ç':
          ipa += 'tʃ';
          break;
        case 'ş':
          ipa += 'ʃ';
          break;
        case 'j':
          ipa += 'ʒ';
          break;
        case 'y':
          ipa += 'j';
          break;
        case 'g':
          // CRITICAL: tur_dfki/vocab.json uses IPA 'ɡ' (U+0261), NEVER ASCII 'g'!
          ipa += findNearestVowelType(word, absPos) === 'front' ? 'ɟ' : '\u0261';
          break;
        case 'k':
          // espeak-ng -v tr always emits 'k' even with front vowels
          ipa += 'k';
          break;
        case 'l':
          ipa += findNearestVowelType(word, absPos) === 'front' ? 'l' : 'ɫ';
          break;
        case 'r':
          ipa += TR_VOWELS.has(prevChar) && TR_VOWELS.has(nextChar) ? 'ɾ' : 'r';
          break;
        case 'b':
        case 'd':
        case 'f':
        case 'h':
        case 'm':
        case 'n':
        case 'p':
        case 's':
        case 't':
        case 'v':
        case 'z':
          ipa += ch;
          break;
        default:
          break;
      }
    }

    offset += syl.length;
  }

  return ipa;
}

/**
 * Converts Turkish / Ottoman / Chagatai Latin text into authentic `espeak-ng -v tr`
 * IPA phonemes matching `landing/public/models/tts/tur_dfki/vocab.json`.
 */
export function turkishToPiperIpa(text: string): string {
  const pre = normalizeTurkishLower(text)
    // Normalize historical diacritics while keeping â, î, û for long vowels
    .replace(/ā/g, 'â')
    .replace(/ī/g, 'î')
    .replace(/ū/g, 'û')
    .replace(/[ėä]/g, 'e')
    .replace(/[ñŋ]/g, 'n')
    .replace(/[ḳq]/g, 'k')
    .replace(/ġ/g, 'g')
    .replace(/[ḫxḥ]/g, 'h')
    .replace(/w/g, 'v')
    .replace(/ṣ/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/[żẓẕ]/g, 'z')
    .replace(/[ʿʾ'’]/g, '')
    .replace(/،/g, ',')
    .replace(/؛/g, ';')
    .replace(/؟/g, '?')
    // Merge Ottoman izafet conjunctions ("devlet ü vatan" -> "devletü vatan")
    .replace(/([a-zçğıiöşüâîû]+)\s+([uü])(?=\s+[a-zçğıiöşüâîû]+)/g, (_m, prev: string, conj: string) => {
      const last = prev[prev.length - 1];
      return TR_VOWELS.has(last) ? `${prev}v${conj}` : `${prev}${conj}`;
    })
    .replace(/\s+/g, ' ')
    .trim();

  if (!pre) return '';

  const tokens = pre.split(' ');
  const outTokens: string[] = [];

  for (const rawToken of tokens) {
    const match = rawToken.match(/^([^a-zçğıiöşüâîû]*)([a-zçğıiöşüâîû]+)([^a-zçğıiöşüâîû]*)$/);
    if (!match) {
      // Standalone punctuation token
      const punct = rawToken.replace(/[^,.;:!?]/g, '');
      if (punct && outTokens.length > 0) {
        outTokens[outTokens.length - 1] += punct;
      }
      continue;
    }

    const coreWord = match[2];
    const trailingPunct = match[3].replace(/[^,.;:!?]/g, '');
    const wordIpa = turkishWordToPiperIpa(coreWord);
    if (wordIpa) {
      outTokens.push(`${wordIpa}${trailingPunct}`);
    }
  }

  return outTokens.join(' ').trim();
}

/**
 * Exact Piper VITS phoneme-ID encoding:
 * `[BOS('^'=1), PAD('_'=0), id1, 0, id2, 0, ..., idN, 0, EOS('$'=2)]`
 */
export function tokenizePiper(ipa: string, vocabData: VitsVocabData): PiperTokenizedInput {
  const idMap = vocabData.phoneme_id_map ?? {};
  const padId = idMap['_']?.[0] ?? 0;
  const bosId = idMap['^']?.[0] ?? 1;
  const eosId = idMap['$']?.[0] ?? 2;

  const ids: number[] = [bosId, padId];

  for (const ch of ipa) {
    const mapped = idMap[ch];
    if (mapped && mapped.length > 0) {
      for (const m of mapped) {
        ids.push(m);
      }
      ids.push(padId);
    }
  }

  ids.push(eosId);

  const input = new BigInt64Array(ids.length);
  for (let i = 0; i < ids.length; i += 1) {
    input[i] = BigInt(ids[i]);
  }
  const inputLengths = new BigInt64Array([BigInt(ids.length)]);

  return { ids, input, inputLengths };
}

/**
 * Adapts Classical Chagatai / Ottoman / Old Turkic Latin (and optional Arabic script
 * for `azb`) into the native script or IPA expected by the selected offline voice model.
 */
export function adaptChagataiForVoice(
  latinText: string,
  voiceId: TtsVoiceId,
  arabicText?: string,
): string {
  const trimmed = latinText.trim();
  if (!trimmed && !arabicText?.trim()) return '';

  switch (voiceId) {
    case 'uzb':
      return adaptToUzbekCyrillic(trimmed);
    case 'azj':
    case 'tahmaz':
      return adaptToAzerbaijaniLatin(trimmed);
    case 'crh':
      return adaptToCrimeanTatarCyrillic(trimmed);
    case 'uig':
      return adaptToUyghurArabic(trimmed);
    case 'tur_dfki':
      return turkishToPiperIpa(trimmed);
    case 'azb':
      return adaptToSouthAzerbaijaniArabic(trimmed, arabicText);
    case 'gag':
      return adaptToGagauzLatin(trimmed);
    case 'tuk':
      return adaptToTurkmenLatin(trimmed);
    case 'alt':
      return adaptToSiberianCyrillic(trimmed, ALT_SPEC);
    case 'kjh':
      return adaptToSiberianCyrillic(trimmed, KJH_SPEC);
    case 'sah':
      return adaptToSiberianCyrillic(trimmed, SAH_SPEC);
    case 'kir':
      return adaptToSiberianCyrillic(trimmed, KIR_SPEC);
    case 'kaz':
      return adaptToSiberianCyrillic(trimmed, KAZ_SPEC);
  }
}

export const adaptTextForVoice = adaptChagataiForVoice;

/**
 * Exact PyTorch `VitsTokenizer` encoding for MMS models:
 * Maps characters through `vocab` and interleaves blank (`pad_id`, default `0`)
 * between every token: `[0, id1, 0, id2, ..., idN, 0]`.
 */
export function tokenizeVits(text: string, vocabData: VitsVocabData): VitsTokenizedInput {
  const vocab = vocabData.vocab ?? {};
  const padId = vocabData.pad_id ?? 0;
  const addBlank = vocabData.add_blank ?? true;
  const rawIds: number[] = [];

  for (const ch of text) {
    const id = vocab[ch];
    if (typeof id === 'number') {
      rawIds.push(id);
    }
  }

  const ids: number[] = [];
  if (rawIds.length > 0) {
    if (addBlank) {
      ids.push(padId);
      for (const id of rawIds) {
        ids.push(id, padId);
      }
    } else {
      ids.push(...rawIds);
    }
  }

  const inputIds = new BigInt64Array(ids.length);
  const attentionMask = new BigInt64Array(ids.length);
  for (let i = 0; i < ids.length; i += 1) {
    inputIds[i] = BigInt(ids[i]);
    attentionMask[i] = 1n;
  }

  return { ids, inputIds, attentionMask };
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function getVoiceUrls(voiceId: TtsVoiceId, baseUrl = '/models/tts'): {
  vocabUrl: string;
  modelUrl: string;
} {
  const root = normalizeBaseUrl(baseUrl);
  return {
    vocabUrl: `${root}/${voiceId}/vocab.json`,
    modelUrl: `${root}/${voiceId}/model.onnx`,
  };
}

export function isCacheApiAvailable(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

export async function isVoiceCached(
  voiceId: TtsVoiceId,
  baseUrl = '/models/tts',
): Promise<boolean> {
  if (!isCacheApiAvailable()) return false;
  try {
    const cache = await window.caches.open(ONNX_TTS_CACHE_NAME);
    const { modelUrl, vocabUrl } = getVoiceUrls(voiceId, baseUrl);
    const [modelMatch, vocabMatch] = await Promise.all([
      cache.match(modelUrl),
      cache.match(vocabUrl),
    ]);
    return Boolean(modelMatch && vocabMatch);
  } catch {
    return false;
  }
}

export async function listCachedVoices(
  baseUrl = '/models/tts',
): Promise<Record<TtsVoiceId, boolean>> {
  const ids = TTS_VOICES.map((v) => v.id);
  const results = await Promise.all(ids.map((id) => isVoiceCached(id, baseUrl)));
  const map = createEmptyCachedVoicesMap();
  for (let i = 0; i < ids.length; i += 1) {
    map[ids[i]] = results[i];
  }
  return map;
}

// In-memory runtime caches for instant repeat synthesis (< 0.4s)
interface OrtSessionLike {
  inputNames?: readonly string[];
  outputNames: readonly string[];
  run(feeds: Record<string, unknown>): Promise<Record<string, { data: ArrayBufferView }>>;
  release?: () => Promise<void>;
}

type OrtTensorCtor = new (
  type: 'int64' | 'float32',
  data: BigInt64Array | Float32Array,
  dims: readonly number[],
) => unknown;

const sessionCache = new Map<TtsVoiceId, OrtSessionLike>();
const vocabCache = new Map<TtsVoiceId, VitsVocabData>();

let activeAudioCtx: AudioContext | null = null;
let activeSourceNode: AudioBufferSourceNode | null = null;
let activePlaybackCancelled = false;

export async function downloadVoicePack(
  voiceId: TtsVoiceId,
  baseUrl = '/models/tts',
  onProgress?: DownloadProgressCallback,
  signal?: AbortSignal,
): Promise<void> {
  if (!isCacheApiAvailable()) {
    throw new Error('Tarayıcınız çevrimdışı önbellek (Cache API) özelliğini desteklemiyor.');
  }

  const meta = getTtsVoiceMeta(voiceId);
  const { vocabUrl, modelUrl } = getVoiceUrls(voiceId, baseUrl);
  const cache = await window.caches.open(ONNX_TTS_CACHE_NAME);

  // 1. Fetch & store vocab.json
  const vocabResp = await fetch(vocabUrl, { signal });
  if (!vocabResp.ok) {
    throw new Error(`Sözlük dosyası alınamadı (HTTP ${vocabResp.status}).`);
  }
  const vocabText = await vocabResp.text();
  const parsedVocab = JSON.parse(vocabText) as VitsVocabData;

  // 2. Fetch lossless FP32 model.onnx with live byte progress
  const modelResp = await fetch(modelUrl, { signal });
  if (!modelResp.ok) {
    throw new Error(`Ses modeli alınamadı (HTTP ${modelResp.status}).`);
  }

  const headerLength = Number(modelResp.headers.get('content-length') ?? '0');
  const totalBytes = headerLength > 0 ? headerLength : meta.sizeBytes;
  onProgress?.(0, 0, totalBytes);

  let modelBuffer: ArrayBuffer;

  if (modelResp.body) {
    const reader = modelResp.body.getReader();
    const chunks: Uint8Array[] = [];
    let loadedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loadedBytes += value.byteLength;
        const pct = Math.min(99, Math.round((loadedBytes / Math.max(1, totalBytes)) * 100));
        onProgress?.(pct, loadedBytes, totalBytes);
      }
    }

    const combined = new Uint8Array(loadedBytes);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }
    modelBuffer = combined.buffer;
  } else {
    modelBuffer = await modelResp.arrayBuffer();
  }

  // 3. Persist both files into Cache API (never triggers a file download!)
  await Promise.all([
    cache.put(
      vocabUrl,
      new Response(vocabText, {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }),
    ),
    cache.put(
      modelUrl,
      new Response(modelBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Length': String(modelBuffer.byteLength),
        },
      }),
    ),
  ]);

  vocabCache.set(voiceId, parsedVocab);
  onProgress?.(100, modelBuffer.byteLength, modelBuffer.byteLength);
}

export async function deleteVoicePack(
  voiceId: TtsVoiceId,
  baseUrl = '/models/tts',
): Promise<void> {
  const existingSession = sessionCache.get(voiceId);
  if (existingSession) {
    sessionCache.delete(voiceId);
    try {
      await existingSession.release?.();
    } catch {
      // Ignore cleanup errors
    }
  }
  vocabCache.delete(voiceId);

  if (!isCacheApiAvailable()) return;
  try {
    const cache = await window.caches.open(ONNX_TTS_CACHE_NAME);
    const { vocabUrl, modelUrl } = getVoiceUrls(voiceId, baseUrl);
    await Promise.all([cache.delete(modelUrl), cache.delete(vocabUrl)]);
  } catch {
    // Ignore cache deletion errors
  }
}

export function stopOnnxPlayback(): void {
  activePlaybackCancelled = true;
  if (activeSourceNode) {
    try {
      activeSourceNode.onended = null;
      activeSourceNode.stop();
      activeSourceNode.disconnect();
    } catch {
      // Already stopped
    }
    activeSourceNode = null;
  }
}

export function isOnnxPlaying(): boolean {
  return activeSourceNode !== null;
}

function getAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('Ses oynatma yalnızca tarayıcı ortamında desteklenir.');
  }
  if (!activeAudioCtx || activeAudioCtx.state === 'closed') {
    const AudioCtxCtor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) {
      throw new Error('Tarayıcınız Web Audio API desteklemiyor.');
    }
    activeAudioCtx = new AudioCtxCtor();
  }
  return activeAudioCtx;
}

function normalizeWaveform(raw: Float32Array, targetPeak = 0.9): Float32Array {
  let peak = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const abs = Math.abs(raw[i]);
    if (abs > peak) peak = abs;
  }
  if (peak < 1e-6) return raw;
  const gain = targetPeak / peak;
  const out = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    out[i] = raw[i] * gain;
  }
  return out;
}

function extractFloat32Waveform(data: ArrayBufferView): Float32Array {
  if (data instanceof Float32Array) {
    return data;
  }
  return new Float32Array(data.buffer, data.byteOffset, Math.floor(data.byteLength / 4));
}

function concatFloat32Arrays(segments: readonly Float32Array[]): Float32Array {
  let total = 0;
  for (const seg of segments) total += seg.length;
  const out = new Float32Array(total);
  let offset = 0;
  for (const seg of segments) {
    out.set(seg, offset);
    offset += seg.length;
  }
  return out;
}

async function getOrCreateSession(
  voiceId: TtsVoiceId,
  baseUrl: string,
  ortWasmPath: string,
): Promise<{
  session: OrtSessionLike;
  vocabData: VitsVocabData;
  TensorCtor: OrtTensorCtor;
}> {
  const ort = await import('onnxruntime-web/wasm');
  const normalizedWasmPath = ortWasmPath.endsWith('/') ? ortWasmPath : `${ortWasmPath}/`;
  // Pass an object with ONLY `wasm` (never a string path!) so onnxruntime-web uses its
  // bundled Emscripten JS glue instead of attempting dynamic `import('/ort/*.mjs')` from /public.
  ort.env.wasm.wasmPaths = {
    wasm: `${normalizedWasmPath}ort-wasm-simd-threaded.wasm`,
  };
  ort.env.wasm.numThreads = 1;

  let vocabData = vocabCache.get(voiceId);
  let session = sessionCache.get(voiceId);

  if (!vocabData || !session) {
    if (!isCacheApiAvailable()) {
      throw new Error('Tarayıcı önbelleği (Cache API) kullanılamıyor.');
    }
    const cache = await window.caches.open(ONNX_TTS_CACHE_NAME);
    const { vocabUrl, modelUrl } = getVoiceUrls(voiceId, baseUrl);

    if (!vocabData) {
      const vocabMatch = await cache.match(vocabUrl);
      if (!vocabMatch) {
        throw new Error('Ses paketi önbellekte bulunamadı. Lütfen önce paketi yükleyin.');
      }
      vocabData = (await vocabMatch.json()) as VitsVocabData;
      vocabCache.set(voiceId, vocabData);
    }

    if (!session) {
      const modelMatch = await cache.match(modelUrl);
      if (!modelMatch) {
        throw new Error('Ses modeli önbellekte bulunamadı. Lütfen önce paketi yükleyin.');
      }
      const modelBuffer = await modelMatch.arrayBuffer();
      const created = await ort.InferenceSession.create(new Uint8Array(modelBuffer), {
        executionProviders: ['wasm'],
      });
      session = created as unknown as OrtSessionLike;
      sessionCache.set(voiceId, session);
    }
  }

  return {
    session,
    vocabData,
    TensorCtor: ort.Tensor as unknown as OrtTensorCtor,
  };
}

/**
 * Synthesizes Chagatai / Ottoman / Old Turkic text using the cached offline ONNX
 * model (`piper` 22050 Hz or `mms` 16000 Hz) and plays through Web Audio API.
 */
export async function speakWithOnnxVoice(
  latinText: string,
  voiceId: TtsVoiceId,
  options: OnnxSpeakOptions = {},
): Promise<void> {
  const {
    baseUrl = '/models/tts',
    ortWasmPath = '/ort/',
    arabic,
    onSynthesizing,
    onStart,
    onEnd,
    onError,
  } = options;

  stopOnnxPlayback();
  activePlaybackCancelled = false;

  const voiceMeta = getTtsVoiceMeta(voiceId);
  const adapted = adaptChagataiForVoice(latinText, voiceId, arabic);
  if (!adapted) {
    onError?.('Seslendirilecek geçerli bir metin bulunamadı.');
    return;
  }

  onSynthesizing?.();

  try {
    // Unlock/resume AudioContext immediately while inside the click gesture
    const audioCtx = getAudioContext();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    const { session, vocabData, TensorCtor } = await getOrCreateSession(
      voiceId,
      baseUrl,
      ortWasmPath,
    );

    if (activePlaybackCancelled) {
      onEnd?.();
      return;
    }

    const isPiper = vocabData.engine === 'piper' || voiceMeta.engine === 'piper';
    let rawWave: Float32Array;
    let sampleRate: number;

    if (isPiper) {
      sampleRate = vocabData.sampling_rate ?? 22050;
      const chunks = splitPiperSentences(latinText);
      const noiseScale = vocabData.inference?.noise_scale ?? 0.667;
      const lengthScale = vocabData.inference?.length_scale ?? 1.0;
      const noiseW = vocabData.inference?.noise_w ?? 0.8;
      const scales = new Float32Array([noiseScale, lengthScale, noiseW]);
      const segments: Float32Array[] = [];

      for (const chunk of chunks) {
        const chunkIpa = turkishToPiperIpa(chunk.text);
        if (!chunkIpa) continue;

        const { input, inputLengths } = tokenizePiper(chunkIpa, vocabData);
        if (input.length <= 3) continue;

        const feeds: Record<string, unknown> = {
          input: new TensorCtor('int64', input, [1, input.length]),
          input_lengths: new TensorCtor('int64', inputLengths, [1]),
          scales: new TensorCtor('float32', scales, [3]),
        };
        if (session.inputNames?.includes('sid')) {
          feeds['sid'] = new TensorCtor('int64', new BigInt64Array([0n]), [1]);
        }

        const outputs = await session.run(feeds);
        if (activePlaybackCancelled) {
          onEnd?.();
          return;
        }

        const waveformTensor =
          outputs['output'] ?? outputs['waveform'] ?? outputs[session.outputNames[0]];
        if (!waveformTensor) {
          throw new Error('Ses modeli boş ses dalgası döndürdü.');
        }

        segments.push(extractFloat32Waveform(waveformTensor.data));
        if (chunk.pauseMs > 0) {
          const pauseSamples = Math.round((sampleRate * chunk.pauseMs) / 1000);
          if (pauseSamples > 0) {
            segments.push(new Float32Array(pauseSamples));
          }
        }
      }

      if (segments.length === 0) {
        onError?.('Metin Türkçe ses modeline dönüştürülemedi.');
        return;
      }

      rawWave = concatFloat32Arrays(segments);
    } else {
      sampleRate = vocabData.sampling_rate ?? 16000;
      const { inputIds, attentionMask } = tokenizeVits(adapted, vocabData);
      if (inputIds.length === 0) {
        onError?.('Metin bu ses modelinin alfabesine dönüştürülemedi.');
        return;
      }

      const dims = [1, inputIds.length];
      const feeds = {
        input_ids: new TensorCtor('int64', inputIds, dims),
        attention_mask: new TensorCtor('int64', attentionMask, dims),
      };

      const outputs = await session.run(feeds);
      if (activePlaybackCancelled) {
        onEnd?.();
        return;
      }

      const waveformTensor = outputs['waveform'] ?? outputs[session.outputNames[0]];
      if (!waveformTensor) {
        throw new Error('Ses modeli boş ses dalgası döndürdü.');
      }

      rawWave = extractFloat32Waveform(waveformTensor.data);
    }

    const normalized = normalizeWaveform(rawWave, 0.9);
    const audioBuffer = audioCtx.createBuffer(1, normalized.length, sampleRate);
    audioBuffer.getChannelData(0).set(normalized);

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);
    activeSourceNode = source;

    source.onended = () => {
      if (activeSourceNode === source) {
        activeSourceNode = null;
      }
      onEnd?.();
    };

    onStart?.();
    source.start(0);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Çevrimdışı ses sentezi sırasında bir hata oluştu.';
    onError?.(msg);
  }
}
