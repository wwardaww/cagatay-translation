export { CagatayTranslator } from './CagatayTranslator';
export { translateTurkishToChagatai } from './engine/translator';
export type { TranslateOptions } from './engine/translator';
export { translateTurkishToOttoman } from './engine/pairs/tr-ota/translate';
export { latinToOttomanArabic } from './engine/pairs/tr-ota/morphology';
export { translateTurkishToOldTurkic } from './engine/pairs/tr-otk/translate';
export {
  latinToOrkhonRunes,
  ORKHON_RUNES,
  ORKHON_WORD_SEPARATOR,
} from './engine/pairs/tr-otk/runes';
export type { RunesConvertOptions } from './engine/pairs/tr-otk/runes';
export { loadCompactLexicon, lookupLexicon, unpackLexiconEntry } from './engine/lexicon';
export {
  buildJoinedArabicSpans,
  buildMorphemeRubySyllables,
  latinToChagataiArabic,
  splitLatinSyllables,
} from './engine/arabicScript';
export {
  chagataiLatinToSpeechText,
  isSpeechSupported,
  NO_TURKISH_VOICE_MESSAGE,
  pickTurkicVoice,
  speakChagatai,
  stopSpeaking,
  waitForVoices,
} from './speech/speak';
export type { SpeakCallbacks, SpeechVoiceCandidate } from './speech/speak';

export {
  adaptChagataiForVoice,
  adaptTextForVoice,
  createEmptyCachedVoicesMap,
  DEFAULT_TTS_VOICE,
  DEFAULT_TTS_VOICE_ID,
  deleteVoicePack,
  downloadVoicePack,
  getDefaultVoiceForPair,
  getTtsVoiceMeta,
  getVoicesForPair,
  isCacheApiAvailable,
  isOnnxPlaying,
  isTtsVoiceId,
  isVoiceCached,
  listCachedVoices,
  ONNX_TTS_CACHE_NAME,
  speakWithOnnxVoice,
  splitPiperSentences,
  stopOnnxPlayback,
  tokenizePiper,
  tokenizeVits,
  TTS_VOICE_GROUPS,
  TTS_VOICES,
  turkishToPiperIpa,
} from './onnxTts';
export type {
  DownloadProgressCallback,
  OnnxSpeakOptions,
  PiperInferenceConfig,
  PiperSentenceChunk,
  PiperTokenizedInput,
  TtsEngineKind,
  TtsVoiceId,
  TtsVoiceMeta,
  TtsVoiceSpec,
  VitsTokenizedInput,
  VitsVocabData,
} from './onnxTts';

export { VoiceFlagIcon } from './components/VoiceFlagIcon';
export type { VoiceFlagIconProps } from './components/VoiceFlagIcon';

export type {
  CagatayTranslatorProps,
  CompactLexicon,
  CompactLexiconTuple,
  LanguagePairId,
  LexiconEntry,
  LexiconPosCode,
  MatchType,
  MorphemeRole,
  RubySyllable,
  SourceSpan,
  TranslatedMorpheme,
  TranslatedWord,
  TranslationResult,
} from './types';
