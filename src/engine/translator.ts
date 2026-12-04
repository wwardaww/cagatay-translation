import type {
  CompactLexicon,
  SourceSpan,
  TranslatedWord,
  TranslationResult,
} from '../types';
import {
  buildMorphemeRubySyllables,
  endsWithConnectingArabic,
  formatMorphemeArabicDisplay,
} from './arabicScript';
import { matchMultiWordPhrase, translateSingleWord } from './morphology';

const PUNCT_TO_ARABIC: Record<string, string> = {
  ',': '،',
  '?': '؟',
  ';': '؛',
  '.': '.',
  '!': '!',
  ':': ':',
};

function mapTrailingPunctToArabic(punct: string): string {
  let out = '';
  for (const ch of punct) {
    out += PUNCT_TO_ARABIC[ch] ?? ch;
  }
  return out;
}

interface RawToken {
  kind: 'word' | 'sep';
  text: string;
}

/**
 * Splits Turkish input into alternating word tokens (letters + Turkish diacritics/circumflex,
 * keeping apostrophe-inflected proper nouns like "Arda'ya" or "İstanbul'da" intact as one word)
 * and separator tokens (spaces, punctuation, digits, newlines).
 */
function tokenizeInput(input: string): RawToken[] {
  const re =
    /([A-Za-zÇçĞğİıÖöŞşÜüÂâÎîÛû]+(?:['’][A-Za-zÇçĞğİıÖöŞşÜüÂâÎîÛû]+)?)|([^A-Za-zÇçĞğİıÖöŞşÜüÂâÎîÛû]+)/g;
  const tokens: RawToken[] = [];
  let match: RegExpExecArray | null = re.exec(input);
  while (match !== null) {
    if (match[1]) {
      tokens.push({ kind: 'word', text: match[1] });
    } else if (match[2]) {
      tokens.push({ kind: 'sep', text: match[2] });
    }
    match = re.exec(input);
  }
  return tokens;
}

function mergeAdjacentPlainSpans(spans: SourceSpan[]): SourceSpan[] {
  const merged: SourceSpan[] = [];
  for (const span of spans) {
    if (!span.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.role === span.role) {
      prev.text += span.text;
    } else {
      merged.push({ ...span });
    }
  }
  return merged;
}

export interface TranslateOptions {
  lexicon?: CompactLexicon | null;
}

/**
 * Translates a Modern Turkish sentence into Classical Chagatai Turkic
 * (Arabic-Persian script + academic Latin transliteration + color-coded morphemes
 * + RTL/LTR ruby syllables + source highlight spans).
 */
export function translateTurkishToChagatai(
  input: string,
  options?: TranslateOptions,
): TranslationResult {
  const lexicon = options?.lexicon ?? null;
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      sourceText: input,
      sourceSpans: [],
      words: [],
      fullArabic: '',
      fullLatin: '',
      lexiconLoaded: lexicon !== null,
    };
  }

  const rawTokens = tokenizeInput(input);
  const words: TranslatedWord[] = [];
  const sourceSpans: SourceSpan[] = [];

  // Extract word-only sequence with token indices so multi-word phrases can look ahead across single spaces
  let idx = 0;
  let sentenceWordIndex = 0;

  while (idx < rawTokens.length) {
    const tok = rawTokens[idx];

    if (tok.kind === 'sep') {
      sourceSpans.push({ text: tok.text, role: 'plain' });

      // Attach immediate punctuation (no leading space) to the previous translated word
      const leadingPunct = tok.text.match(/^[,?!.;:]+/);
      if (leadingPunct && words.length > 0) {
        const lastWord = words[words.length - 1];
        lastWord.trailingPunctLatin += leadingPunct[0];
        lastWord.trailingPunctArabic += mapTrailingPunctToArabic(leadingPunct[0]);
      }

      if (/[.!?]/.test(tok.text)) {
        sentenceWordIndex = 0;
      }
      idx += 1;
      continue;
    }

    // Check 2-word phrase lookahead when separated by simple whitespace
    const nextSep = rawTokens[idx + 1];
    const nextWord = rawTokens[idx + 2];
    const canLookAhead =
      nextSep?.kind === 'sep' &&
      /^\s+$/.test(nextSep.text) &&
      nextWord?.kind === 'word';

    if (canLookAhead) {
      const phrase = matchMultiWordPhrase([tok.text, nextWord.text], 0);
      if (phrase) {
        for (const pw of phrase.words) {
          const finalized = pw.morphemes.map((m, mIdx) => {
            const prev = mIdx > 0 ? pw.morphemes[mIdx - 1] : null;
            const next = mIdx < pw.morphemes.length - 1 ? pw.morphemes[mIdx + 1] : null;
            return {
              arabic: m.arabic,
              arabicDisplay: formatMorphemeArabicDisplay(
                m.arabic,
                prev !== null && endsWithConnectingArabic(prev.arabic),
                next !== null && endsWithConnectingArabic(m.arabic),
              ),
              latin: m.latin,
              label: m.label,
              role: m.role,
            };
          });
          const { ltr, rtl } = buildMorphemeRubySyllables(pw.latin, finalized);
          words.push({
            source: pw.source,
            latin: pw.latin,
            arabic: pw.arabic,
            trailingPunctArabic: '',
            trailingPunctLatin: '',
            turkishGloss: pw.turkishGloss,
            morphemes: finalized,
            syllablesLtr: ltr,
            syllablesRtl: rtl,
            matchType: 'phrase',
            sourceIds: ['rahimi_2016', 'eckmann_1988'],
          });
        }
        sourceSpans.push(...phrase.sourceSpans);
        sentenceWordIndex += phrase.consumedWords;
        idx += 3;
        continue;
      }
    }

    // Single-word translation
    const single = translateSingleWord(tok.text, lexicon, sentenceWordIndex);
    words.push(single.word);
    sourceSpans.push(...single.sourceSpans);
    sentenceWordIndex += 1;
    idx += 1;
  }

  const fullLatin = words
    .map((w) => `${w.latin}${w.trailingPunctLatin}`)
    .join(' ')
    .trim();

  const fullArabic = words
    .map((w) => `${w.arabic}${w.trailingPunctArabic}`)
    .join(' ')
    .trim();

  return {
    sourceText: input,
    sourceSpans: mergeAdjacentPlainSpans(sourceSpans),
    words,
    fullArabic,
    fullLatin,
    lexiconLoaded: lexicon !== null,
  };
}
