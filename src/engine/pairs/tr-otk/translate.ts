import type { SourceSpan, TranslatedWord, TranslationResult } from '../../../types';
import type { TranslateOptions } from '../../translator';
import { translateOldTurkicWord } from './morphology';
import { ORKHON_RUNES, ORKHON_WORD_SEPARATOR } from './runes';
import { buildMorphemeRubySyllables } from '../../arabicScript';
import { toTrLower } from '../../lexicon';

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
 * Translates a Modern Turkish sentence into 8th-century Orkhon Old Turkic
 * (`tr → otk`, Unicode `U+10C00–U+10C48` with `U+205A` `⁚` word separators).
 */
export function translateTurkishToOldTurkic(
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
  let idx = 0;
  let sentenceWordIndex = 0;

  while (idx < rawTokens.length) {
    const tok = rawTokens[idx];
    if (tok.kind === 'sep') {
      sourceSpans.push({ text: tok.text, role: 'plain' });
      const leadingPunct = tok.text.match(/^[,?!.;:]+/);
      if (leadingPunct && words.length > 0) {
        const lastWord = words[words.length - 1];
        lastWord.trailingPunctLatin += leadingPunct[0];
      }
      if (/[.!?]/.test(tok.text)) {
        sentenceWordIndex = 0;
      }
      idx += 1;
      continue;
    }

    // Canonical Köl Tigin fixed phrase: "Türk milleti" / "Türk halkı" -> "türk budun" (𐱅𐰇𐰼𐰜⁚𐰉𐰆𐰑𐰣)
    const nextSep = rawTokens[idx + 1];
    const nextWord = rawTokens[idx + 2];
    if (
      nextSep?.kind === 'sep' &&
      /^\s+$/.test(nextSep.text) &&
      nextWord?.kind === 'word' &&
      toTrLower(tok.text) === 'türk' &&
      (toTrLower(nextWord.text) === 'milleti' ||
        toTrLower(nextWord.text) === 'halkı' ||
        toTrLower(nextWord.text) === 'ulusu')
    ) {
      const w1Morph = [
        { arabic: '𐱅𐰇𐰼𐰜', arabicDisplay: '𐱅𐰇𐰼𐰜', latin: 'türk', label: 'Türk', role: 'root' as const },
      ];
      const w2Morph = [
        { arabic: '𐰉𐰆𐰑𐰣', arabicDisplay: '𐰉𐰆𐰑𐰣', latin: 'budun', label: 'millet, budun', role: 'root' as const },
      ];
      const s1 = buildMorphemeRubySyllables('türk', w1Morph);
      const s2 = buildMorphemeRubySyllables('budun', w2Morph);
      words.push(
        {
          source: tok.text,
          latin: 'türk',
          arabic: '𐱅𐰇𐰼𐰜',
          trailingPunctArabic: '',
          trailingPunctLatin: '',
          turkishGloss: 'Türk',
          morphemes: w1Morph,
          syllablesLtr: s1.ltr,
          syllablesRtl: s1.rtl,
          matchType: 'phrase',
          sourceIds: ['orkhon_inscriptions_pd'],
        },
        {
          source: nextWord.text,
          latin: 'budun',
          arabic: '𐰉𐰆𐰑𐰣',
          trailingPunctArabic: '',
          trailingPunctLatin: '',
          turkishGloss: 'millet, budun',
          morphemes: w2Morph,
          syllablesLtr: s2.ltr,
          syllablesRtl: s2.rtl,
          matchType: 'phrase',
          sourceIds: ['orkhon_inscriptions_pd'],
        },
      );
      sourceSpans.push(
        { text: tok.text, role: 'root' },
        { text: nextSep.text, role: 'plain' },
        { text: nextWord.text, role: 'root' },
      );
      sentenceWordIndex += 2;
      idx += 3;
      continue;
    }

    // Special classical Old Turkic equative phrase: "su gibi" -> "subça" (𐰽𐰆𐰉𐰲𐰀), "dağ gibi" -> "tagça" (𐱃𐰍𐰲𐰀)
    if (
      nextSep?.kind === 'sep' &&
      /^\s+$/.test(nextSep.text) &&
      nextWord?.kind === 'word' &&
      toTrLower(nextWord.text) === 'gibi'
    ) {
      const baseRes = translateOldTurkicWord(tok.text, lexicon, sentenceWordIndex);
      const baseWord = baseRes.word;
      if (baseWord.morphemes.length === 1) {
        const eqLatin = `${baseWord.latin}ça`;
        const eqRunes = `${baseWord.arabic}${ORKHON_RUNES.CH}${ORKHON_RUNES.A}`;
        const morphemes = [
          baseWord.morphemes[0],
          {
            arabic: `${ORKHON_RUNES.CH}${ORKHON_RUNES.A}`,
            arabicDisplay: `${ORKHON_RUNES.CH}${ORKHON_RUNES.A}`,
            latin: '-ça',
            label: 'gibi (eşitlik)',
            role: 'person' as const,
          },
        ];
        const { ltr, rtl } = buildMorphemeRubySyllables(eqLatin, morphemes);
        words.push({
          source: `${tok.text} ${nextWord.text}`,
          latin: eqLatin,
          arabic: eqRunes,
          trailingPunctArabic: '',
          trailingPunctLatin: '',
          turkishGloss: `${baseWord.turkishGloss} gibi`,
          morphemes,
          syllablesLtr: ltr,
          syllablesRtl: rtl,
          matchType: 'phrase',
          sourceIds: ['orkhon_inscriptions_pd'],
        });
        sourceSpans.push({ text: tok.text, role: 'root' });
        sourceSpans.push({ text: nextSep.text, role: 'plain' });
        sourceSpans.push({ text: nextWord.text, role: 'person' });
        sentenceWordIndex += 2;
        idx += 3;
        continue;
      }
    }

    const res = translateOldTurkicWord(tok.text, lexicon, sentenceWordIndex);
    words.push(res.word);
    sourceSpans.push(...res.sourceSpans);
    sentenceWordIndex += 1;
    idx += 1;
  }

  const fullLatin = words
    .map((w) => `${w.latin}${w.trailingPunctLatin}`)
    .join(' ')
    .trim();

  // Epigraphic Orkhon standard: separate words cleanly with U+205A (`⁚`)
  const fullArabic = words
    .map((w) => w.arabic)
    .filter(Boolean)
    .join(ORKHON_WORD_SEPARATOR);

  return {
    sourceText: input,
    sourceSpans: mergeSpans(sourceSpans),
    words,
    fullArabic,
    fullLatin,
    lexiconLoaded: lexicon !== null,
  };
}
