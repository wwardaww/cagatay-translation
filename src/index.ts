export { CagatayTranslator } from './CagatayTranslator';
export { translateTurkishToChagatai } from './engine/translator';
export type { TranslateOptions } from './engine/translator';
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

export type {
  CagatayTranslatorProps,
  CompactLexicon,
  CompactLexiconTuple,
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
