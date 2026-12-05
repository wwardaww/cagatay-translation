import type { SourceSpan, TranslatedWord, TranslationResult } from '../../../types';
import type { TranslateOptions } from '../../translator';
import { translateOttomanWord } from './morphology';

const PUNCT_TO_OTTOMAN: Record<string, string> = {
  ',': '،',
  '?': '؟',
  ';': '؛',
  '.': '.',
  '!': '!',
  ':': ':',
};

function mapTrailingPunct(punct: string): string {
  let out = '';
  for (const ch of punct) {
    out += PUNCT_TO_OTTOMAN[ch] ?? ch;
  }
  return out;
}

interface RawToken {
  kind: 'word' | 'sep';
  text: string;
}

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

function mergeSpans(spans: SourceSpan[]): SourceSpan[] {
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

/**
 * Translates a Modern Turkish sentence into Classical / Late Ottoman Turkish
 * (`tr → ota`, Kāmûs-ı Türkî 1901 & Redhouse 1890 orthographic standard).
 */
export function translateTurkishToOttoman(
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
  let sentenceWordIndex = 0;

  for (const tok of rawTokens) {
    if (tok.kind === 'sep') {
      sourceSpans.push({ text: tok.text, role: 'plain' });
      const leadingPunct = tok.text.match(/^[,?!.;:]+/);
      if (leadingPunct && words.length > 0) {
        const lastWord = words[words.length - 1];
        lastWord.trailingPunctLatin += leadingPunct[0];
        lastWord.trailingPunctArabic += mapTrailingPunct(leadingPunct[0]);
      }
      if (/[.!?]/.test(tok.text)) {
        sentenceWordIndex = 0;
      }
      continue;
    }

    const res = translateOttomanWord(tok.text, lexicon, sentenceWordIndex);
    words.push(res.word);
    sourceSpans.push(...res.sourceSpans);
    sentenceWordIndex += 1;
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
    sourceSpans: mergeSpans(sourceSpans),
    words,
    fullArabic,
    fullLatin,
    lexiconLoaded: lexicon !== null,
  };
}
