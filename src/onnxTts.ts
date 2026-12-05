/**
 * 100% browser-side offline ONNX VITS multi-Turkic TTS engine.
 *
 * - Lazy-imports `onnxruntime-web` only when speech synthesis is triggered.
 * - Caches lossless FP32 VITS ONNX models (~109.0 MB each) in the browser Cache API
 *   (no local file downloads to the user's Downloads folder).
 * - Adapts Classical Chagatai Latin transliteration into each target Turkic
 *   model's native orthography & phonology (Azerbaijani Latin, Crimean Tatar
 *   Cyrillic, Modern Uyghur Arabic-Persian).
 */

export type TtsVoiceId = 'uzb' | 'azj' | 'tahmaz' | 'crh' | 'uig';

export interface TtsVoiceMeta {
  id: TtsVoiceId;
  label: string;
  modelName: string;
  sizeBytes: number;
  sizeLabel: string;
  scriptLabel: string;
}

export interface VitsVocabData {
  vocab: Record<string, number>;
  add_blank?: boolean;
  sampling_rate?: number;
  pad_id?: number;
}

export interface VitsTokenizedInput {
  ids: number[];
  inputIds: BigInt64Array;
  attentionMask: BigInt64Array;
}

export type DownloadProgressCallback = (
  percent: number,
  loadedBytes: number,
  totalBytes: number,
) => void;

export interface OnnxSpeakOptions {
  baseUrl?: string;
  ortWasmPath?: string;
  onSynthesizing?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export const ONNX_TTS_CACHE_NAME = 'cagatay-sama-onnx-tts-v2';
export const DEFAULT_TTS_VOICE: TtsVoiceId = 'uzb';
export const DEFAULT_TTS_VOICE_ID: TtsVoiceId = DEFAULT_TTS_VOICE;

/** Exact ordered list of the 5 supported offline Turkic ONNX VITS voices */
export const TTS_VOICES: readonly TtsVoiceMeta[] = [
  {
    id: 'uzb',
    label: 'Özbekçe',
    modelName: 'facebook/mms-tts-uzb-script_cyrillic',
    sizeBytes: 114_299_891,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Özbek Kiril',
  },
  {
    id: 'azj',
    label: 'Azerbaycanca',
    modelName: 'facebook/mms-tts-azj-script_latin',
    sizeBytes: 114_297_587,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Azerbaycan Latin',
  },
  {
    id: 'tahmaz',
    label: 'Tahmazca',
    modelName: 'tahmaz/mms-tts-azerbaijani-finetuned',
    sizeBytes: 114_297_587,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Azerbaycan Latin (ince ayar)',
  },
  {
    id: 'crh',
    label: 'Kırım Tatarcası',
    modelName: 'facebook/mms-tts-crh',
    sizeBytes: 114_299_123,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Kırım Tatar Kiril',
  },
  {
    id: 'uig',
    label: 'Uygurca',
    modelName: 'facebook/mms-tts-uig-script_arabic',
    sizeBytes: 114_296_819,
    sizeLabel: '109.0 MB',
    scriptLabel: 'Modern Uygur Arap-Fars',
  },
] as const;

export function isTtsVoiceId(value: string | null | undefined): value is TtsVoiceId {
  return (
    value === 'uzb' ||
    value === 'azj' ||
    value === 'tahmaz' ||
    value === 'crh' ||
    value === 'uig'
  );
}

export function getTtsVoiceMeta(voiceId: TtsVoiceId): TtsVoiceMeta {
  return TTS_VOICES.find((v) => v.id === voiceId) ?? TTS_VOICES[0];
}

// Allowed character sets matching each exported model's vocab.json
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

const LATIN_VOWELS = new Set(['a', 'e', 'ė', 'i', 'ı', 'o', 'ö', 'u', 'ü']);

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

/**
 * Adapts Classical Chagatai Latin transliteration into the native script &
 * phonology expected by the selected Turkic ONNX VITS voice model.
 */
export function adaptChagataiForVoice(latinText: string, voiceId: TtsVoiceId): string {
  const trimmed = latinText.trim();
  if (!trimmed) return '';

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
  }
}

/**
 * Exact PyTorch `VitsTokenizer` encoding:
 * Maps characters through `vocab` and interleaves blank (`pad_id`, default `0`)
 * between every token: `[0, id1, 0, id2, ..., idN, 0]`.
 */
export function tokenizeVits(text: string, vocabData: VitsVocabData): VitsTokenizedInput {
  const padId = vocabData.pad_id ?? 0;
  const addBlank = vocabData.add_blank ?? true;
  const rawIds: number[] = [];

  for (const ch of text) {
    const id = vocabData.vocab[ch];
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
  const [uzb, azj, tahmaz, crh, uig] = await Promise.all([
    isVoiceCached('uzb', baseUrl),
    isVoiceCached('azj', baseUrl),
    isVoiceCached('tahmaz', baseUrl),
    isVoiceCached('crh', baseUrl),
    isVoiceCached('uig', baseUrl),
  ]);
  return { uzb, azj, tahmaz, crh, uig };
}

// In-memory runtime caches for instant repeat synthesis (< 0.4s)
interface OrtSessionLike {
  outputNames: readonly string[];
  run(feeds: Record<string, unknown>): Promise<Record<string, { data: ArrayBufferView }>>;
  release?: () => Promise<void>;
}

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

async function getOrCreateSession(
  voiceId: TtsVoiceId,
  baseUrl: string,
  ortWasmPath: string,
): Promise<{
  session: OrtSessionLike;
  vocabData: VitsVocabData;
  TensorCtor: new (type: 'int64', data: BigInt64Array, dims: readonly number[]) => unknown;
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
    TensorCtor: ort.Tensor as unknown as new (
      type: 'int64',
      data: BigInt64Array,
      dims: readonly number[],
    ) => unknown,
  };
}

/**
 * Synthesizes Chagatai Latin text using the cached offline ONNX VITS model
 * for `voiceId` and plays the 16 kHz waveform through Web Audio API.
 */
export async function speakWithOnnxVoice(
  latinText: string,
  voiceId: TtsVoiceId,
  options: OnnxSpeakOptions = {},
): Promise<void> {
  const {
    baseUrl = '/models/tts',
    ortWasmPath = '/ort/',
    onSynthesizing,
    onStart,
    onEnd,
    onError,
  } = options;

  stopOnnxPlayback();
  activePlaybackCancelled = false;

  const adapted = adaptChagataiForVoice(latinText, voiceId);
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

    const rawWave = extractFloat32Waveform(waveformTensor.data);
    const normalized = normalizeWaveform(rawWave, 0.9);
    const sampleRate = vocabData.sampling_rate ?? 16000;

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
