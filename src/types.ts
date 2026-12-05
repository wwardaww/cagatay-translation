import type { TtsVoiceId } from './onnxTts';

export type LanguagePairId = 'tr-chg' | 'tr-ota' | 'tr-otk';

export type MorphemeRole = 'root' | 'tense' | 'person' | 'copula';

export type LexiconPosCode = 'n' | 'v' | 'f' | 'i' | 'a' | 'd' | 'p' | 'e' | 'b' | 'u';

/**
 * Compact tuple emitted by compress-lexicon.mjs:
 * [chagatai_latin, chagatai_arabic, posCode, shortTurkishGloss, sourceBitmask]
 */
export type CompactLexiconTuple = [string, string, LexiconPosCode, string, number];

export interface CompactLexicon {
  v: number;
  s: string[];
  e: CompactLexiconTuple[];
  i: Record<string, number[]>;
}

export interface LexiconEntry {
  latin: string;
  arabic: string;
  pos: LexiconPosCode;
  gloss: string;
  sourceIds: string[];
}

export interface SourceSpan {
  text: string;
  role: MorphemeRole | 'plain';
}

export interface RubySyllable {
  text: string;
  role: MorphemeRole;
}

export interface TranslatedMorpheme {
  /** Chagatai Arabic segment (raw, without display-only ZWJ) */
  arabic: string;
  /** Chagatai Arabic display segment with tatweel/kashida markers for breakdown boxes (e.g. "كەلـ", "ديـ", "ـنگيز") */
  arabicDisplay: string;
  /** Chagatai Latin segment (e.g. "kel-", "-di", "-ñiz") */
  latin: string;
  /** Concise Turkish grammatical label / gloss shown at bottom of morpheme pill (e.g. "gel", "geçmiş", "siz", "-dır") */
  label: string;
  role: MorphemeRole;
}

export type MatchType = 'phrase' | 'lexicon' | 'morphological' | 'phonetic' | 'proper';

export interface TranslatedWord {
  /** Original Turkish word/phrase piece */
  source: string;
  /** Chagatai Latin transliteration (LTR) */
  latin: string;
  /** Chagatai Arabic-Persian script (RTL) */
  arabic: string;
  /** Trailing punctuation attached to this word in Chagatai (e.g. "،", "؟", ".") */
  trailingPunctArabic: string;
  /** Trailing punctuation in Latin (e.g. ",", "?", ".") */
  trailingPunctLatin: string;
  /** Turkish gloss displayed under Latin headword in breakdown card */
  turkishGloss: string;
  /** Morpheme breakdown in morphological order: [root, ...suffixes] */
  morphemes: TranslatedMorpheme[];
  /** Syllables in LTR reading order (e.g. ["kel", "di", "ñiz"]) */
  syllablesLtr: RubySyllable[];
  /** Syllables in RTL display order aligned with Arabic word (e.g. ["ñiz", "di", "kel"]) */
  syllablesRtl: RubySyllable[];
  matchType: MatchType;
  sourceIds: string[];
}

export interface TranslationResult {
  sourceText: string;
  sourceSpans: SourceSpan[];
  words: TranslatedWord[];
  fullArabic: string;
  fullLatin: string;
  lexiconLoaded: boolean;
}

export interface CagatayTranslatorProps {
  /** Initial Turkish text in the source editor. Defaults to "Hoş geldiniz, hâliniz nasıldır?" */
  initialText?: string;
  /** Controlled external value (optional) */
  value?: string;
  /** Initial active language pair tab (default: "tr-chg") */
  initialPair?: LanguagePairId;
  /** Callback fired whenever the active language pair tab changes */
  onPairChange?: (pair: LanguagePairId) => void;
  /** Callback fired whenever the source Turkish text changes */
  onChange?: (text: string) => void;
  /** Callback fired whenever a new translation result is computed */
  onTranslate?: (result: TranslationResult) => void;
  /** Callback fired whenever the RTL syllable ordering switch ("Heceleri sırala") changes */
  onSyllablesRtlChange?: (syllablesRtl: boolean) => void;
  /** URL to fetch the compact Chagatai lexicon JSON (default: "/data/lexicon-tr-chg.min.json") */
  lexiconUrl?: string;
  /** URL to fetch the compact Ottoman Turkish lexicon JSON (default: "/data/lexicon-tr-ota.min.json") */
  ottomanLexiconUrl?: string;
  /** URL to fetch the compact Old Turkic / Göktürkçe lexicon JSON (default: "/data/lexicon-tr-otk.min.json") */
  gokturkLexiconUrl?: string;
  /** Pre-loaded compact Chagatai lexicon object (skips network fetch when provided) */
  lexicon?: CompactLexicon;
  /** Pre-loaded compact Ottoman lexicon object (optional) */
  ottomanLexicon?: CompactLexicon;
  /** Pre-loaded compact Old Turkic lexicon object (optional) */
  gokturkLexicon?: CompactLexicon;
  /** GitHub repository URL for the "Açık kaynak / Kodu GitHub'da incele" badge */
  githubUrl?: string;
  /** Hide the top header ("Türkçeden Çağataycaya çeviri" + GitHub badge) when embedding in custom layouts */
  hideHeader?: boolean;
  /** Maximum character limit (default: 500) */
  maxLength?: number;
  /** Optional custom speech handler (overrides built-in browser ONNX VITS playback) */
  onSpeak?: (payload: { latin: string; speechText: string; arabic: string }) => void | Promise<void>;
  /** Base URL for offline ONNX TTS voice packs (default: "/models/tts") */
  ttsModelBaseUrl?: string;
  /** Path to onnxruntime-web WASM assets (default: "/ort/") */
  ortWasmPath?: string;
  /** Default selected Turkic TTS voice ID (default: "uzb" — Özbekçe) */
  defaultTtsVoice?: TtsVoiceId;
  /** Optional extra CSS class */
  className?: string;
}
