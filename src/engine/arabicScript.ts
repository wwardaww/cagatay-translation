import type { MorphemeRole, RubySyllable, TranslatedMorpheme } from '../types';

/**
 * Arabic-Persian letters that DO NOT connect to the following (left) letter.
 */
export const NON_CONNECTING_ARABIC = new Set<string>([
  'ا', 'آ', 'أ', 'إ', 'ٱ',
  'د', 'ذ', 'ر', 'ز', 'ژ',
  'و', 'ؤ', 'ە', 'ة', 'ى', 'ء',
]);

const ARABIC_LETTER_RE = /[\u0600-\u06FF]/;

export function endsWithConnectingArabic(text: string): boolean {
  for (let i = text.length - 1; i >= 0; i--) {
    const ch = text[i];
    if (ARABIC_LETTER_RE.test(ch)) {
      return !NON_CONNECTING_ARABIC.has(ch);
    }
  }
  return false;
}

export function startsWithArabicLetter(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ARABIC_LETTER_RE.test(ch)) {
      return true;
    }
  }
  return false;
}

export interface JoinedArabicSpan {
  text: string;
  role: MorphemeRole;
}

/**
 * Produces ZWJ-bridged Arabic spans so coloring adjacent morphemes with <span>
 * preserves cursive Arabic joining across span boundaries in all browsers.
 */
export function buildJoinedArabicSpans(morphemes: TranslatedMorpheme[]): JoinedArabicSpan[] {
  const ZWJ = '\u200D';
  return morphemes.map((m, idx) => {
    const prev = idx > 0 ? morphemes[idx - 1] : null;
    const next = idx < morphemes.length - 1 ? morphemes[idx + 1] : null;

    const connectPrev =
      prev !== null &&
      endsWithConnectingArabic(prev.arabic) &&
      startsWithArabicLetter(m.arabic);

    const connectNext =
      next !== null &&
      endsWithConnectingArabic(m.arabic) &&
      startsWithArabicLetter(next.arabic);

    const prefix = connectPrev ? ZWJ : '';
    const suffix = connectNext ? ZWJ : '';

    return {
      text: `${prefix}${m.arabic}${suffix}`,
      role: m.role,
    };
  });
}

/**
 * Formats an individual morpheme for the "Kelime kelime" pill box, adding
 * tatweel ("ـ") where the morpheme connects to an adjacent morpheme.
 */
export function formatMorphemeArabicDisplay(
  arabic: string,
  connectsRight: boolean,
  connectsLeft: boolean,
): string {
  const clean = arabic.trim();
  if (!clean) return clean;
  const rightMark = connectsRight && startsWithArabicLetter(clean) ? 'ـ' : '';
  const leftMark = connectsLeft && endsWithConnectingArabic(clean) ? 'ـ' : '';
  return `${rightMark}${clean}${leftMark}`;
}

const BACK_VOWELS = new Set(['a', 'â', 'ā', 'ı', 'o', 'u', 'ū']);
const ALL_VOWELS = new Set([
  'a', 'â', 'ā', 'e', 'ė', 'ä', 'ı', 'i', 'î', 'ī', 'o', 'ö', 'u', 'û', 'ū', 'ü',
]);

export function isBackHarmonic(word: string): boolean {
  const lower = word.toLowerCase();
  for (let i = lower.length - 1; i >= 0; i--) {
    const ch = lower[i];
    if (ALL_VOWELS.has(ch)) {
      return BACK_VOWELS.has(ch);
    }
  }
  return true;
}

/**
 * Deterministic Latin -> Classical Chagatai Arabic-Persian script converter.
 * Follows landing/sozluk/guidelines.md §2.1 & §2.2:
 *  - p -> پ, ç -> چ, j -> ژ, g -> گ, ġ -> غ, ḳ/q -> ق, k -> ک, x/ḫ -> خ, ñ -> نگ
 *  - Word-initial vowels: a -> آ, o/ö/u/ü -> او, ı/i -> ای, e/ė -> اە/ای
 *  - Internal/final vowels written transparently with hurûf-ı med (ا / و / ی / ە)
 */
export function latinToChagataiArabic(
  latinInput: string,
  options?: { isSuffix?: boolean; backVowelContext?: boolean },
): string {
  const clean = latinInput.trim();
  if (!clean) return '';

  // Handle multi-word phrases word by word
  if (clean.includes(' ')) {
    return clean
      .split(/\s+/)
      .map((part) => latinToChagataiArabic(part, options))
      .join(' ');
  }

  const lower = clean
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/^[-+]+|[-+]+$/g, '');

  if (!lower) return '';

  const isSuffix = options?.isSuffix ?? false;
  const backContext = options?.backVowelContext ?? isBackHarmonic(lower);

  let out = '';
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    const isFirst = i === 0 && !isSuffix;
    const isLast = i === lower.length - 1;

    switch (ch) {
      case 'a':
      case 'â':
      case 'ā':
        if (isFirst) {
          out += 'آ';
        } else {
          out += 'ا';
        }
        break;
      case 'e':
      case 'ä':
        if (isFirst) {
          out += 'ئە';
        } else if (isLast) {
          out += 'ە';
        } else {
          out += 'ە';
        }
        break;
      case 'ė':
        if (isFirst) {
          out += 'ای';
        } else {
          out += 'ی';
        }
        break;
      case 'ı':
      case 'i':
      case 'î':
      case 'ī':
        if (isFirst) {
          out += 'ای';
        } else {
          out += 'ی';
        }
        break;
      case 'o':
      case 'ö':
      case 'u':
      case 'û':
      case 'ū':
      case 'ü':
        if (isFirst) {
          out += 'او';
        } else {
          out += 'و';
        }
        break;
      case 'b':
        out += 'ب';
        break;
      case 'p':
        out += 'پ';
        break;
      case 't':
        out += 'ت';
        break;
      case 'c':
        out += 'ج';
        break;
      case 'ç':
        out += 'چ';
        break;
      case 'x':
      case 'ḫ':
        out += 'خ';
        break;
      case 'ḥ':
        out += 'ح';
        break;
      case 'h':
        out += 'ه';
        break;
      case 'd':
        out += 'د';
        break;
      case 'r':
        out += 'ر';
        break;
      case 'z':
        out += 'ز';
        break;
      case 'j':
        out += 'ژ';
        break;
      case 's':
        out += 'س';
        break;
      case 'ş':
        out += 'ش';
        break;
      case 'ġ':
      case 'ğ':
        out += 'غ';
        break;
      case 'ḳ':
      case 'q':
        out += 'ق';
        break;
      case 'k':
        out += backContext && !lower.includes('e') && !lower.includes('i') && !lower.includes('ö') && !lower.includes('ü')
          ? 'ق'
          : 'ک';
        break;
      case 'g':
        out += 'گ';
        break;
      case 'ñ':
      case 'ŋ':
        out += 'نگ';
        break;
      case 'l':
        out += 'ل';
        break;
      case 'm':
        out += 'م';
        break;
      case 'n':
        out += 'ن';
        break;
      case 'f':
        out += 'ف';
        break;
      case 'v':
      case 'w':
        out += 'و';
        break;
      case 'y':
        out += 'ی';
        break;
      case 'ʿ':
      case "'":
      case '’':
        // Skip scholarly transcription glottal marks in phonetic fallback
        break;
      default:
        // Keep Arabic letters as-is if already Arabic
        if (ARABIC_LETTER_RE.test(ch)) {
          out += ch;
        }
        break;
    }
  }

  return out;
}

/**
 * Syllabifies a single Latin word (without punctuation) using standard Turkic
 * V/CV syllable onset rules: each consonant before a vowel starts the new syllable.
 */
export function splitLatinSyllables(word: string): string[] {
  const clean = word.replace(/^[-+]+|[-+]+$/g, '');
  if (!clean) return [];

  const chars = Array.from(clean);
  const vowelPositions: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (ALL_VOWELS.has(chars[i].toLowerCase())) {
      vowelPositions.push(i);
    }
  }

  if (vowelPositions.length <= 1) {
    return [clean];
  }

  const syllables: string[] = [];
  let start = 0;

  for (let v = 0; v < vowelPositions.length - 1; v++) {
    const curV = vowelPositions[v];
    const nextV = vowelPositions[v + 1];
    const consonantsBetween = nextV - curV - 1;

    let splitAt: number;
    if (consonantsBetween === 0) {
      splitAt = nextV;
    } else {
      // One consonant goes to the onset of the next syllable
      splitAt = nextV - 1;
    }

    syllables.push(chars.slice(start, splitAt).join(''));
    start = splitAt;
  }

  syllables.push(chars.slice(start).join(''));
  return syllables.filter(Boolean);
}

/**
 * Splits a translated Chagatai word into syllables while coloring each syllable
 * according to the morpheme role that owns its nucleus/tail (matching ceviri.png:
 * "kel" [root], "di" [tense], "ñiz" [person]; "hâ" [root], "li" [root], "ñiz" [person];
 * "ne" [root], "çük" [root], "dür" [copula]).
 */
export function buildMorphemeRubySyllables(
  fullLatin: string,
  morphemes: TranslatedMorpheme[],
): { ltr: RubySyllable[]; rtl: RubySyllable[] } {
  const rawSyllables = splitLatinSyllables(fullLatin);
  if (rawSyllables.length === 0) {
    return { ltr: [], rtl: [] };
  }

  // Build per-character role map by concatenating cleaned morpheme Latin pieces
  const roleByChar: MorphemeRole[] = [];
  for (const m of morphemes) {
    const piece = m.latin.replace(/^[-+]+|[-+]+$/g, '');
    for (let i = 0; i < Array.from(piece).length; i++) {
      roleByChar.push(m.role);
    }
  }

  // Assign each syllable the role of its vowel nucleus (or rightmost char if consonant-only)
  const ltr: RubySyllable[] = [];
  let cursor = 0;
  for (const syl of rawSyllables) {
    const sylChars = Array.from(syl);
    const len = sylChars.length;
    let role: MorphemeRole = 'root';

    if (roleByChar.length > 0) {
      // Find vowel index in this syllable; if the syllable starts with a suffix character,
      // prefer the suffix role when majority or vowel belongs to the suffix.
      let vowelOffset = -1;
      for (let i = 0; i < len; i++) {
        if (ALL_VOWELS.has(sylChars[i].toLowerCase())) {
          vowelOffset = i;
          break;
        }
      }
      const probeIdx = Math.min(
        roleByChar.length - 1,
        cursor + (vowelOffset >= 0 ? vowelOffset : len - 1),
      );
      const endIdx = Math.min(roleByChar.length - 1, cursor + len - 1);

      const vowelRole = roleByChar[probeIdx] ?? 'root';
      const endRole = roleByChar[endIdx] ?? 'root';
      const startRole = roleByChar[Math.min(roleByChar.length - 1, cursor)] ?? 'root';

      // Example: "hâl" + "-iñiz" -> "hâ" (root), "li" (l=root, i=person -> keep root if starts root & ends just 1 vowel before person tail, or if single-syllable suffix).
      // Look at ceviri.png: "ñiz·li·hâ" has "hâ" white, "li" white, "ñiz" green!
      if (startRole === 'root' && vowelRole !== 'root' && cursor + len < roleByChar.length && roleByChar[cursor + len] === vowelRole) {
        role = 'root';
      } else if (vowelRole !== 'root') {
        role = vowelRole;
      } else if (endRole !== 'root' && startRole !== 'root') {
        role = endRole;
      } else {
        role = startRole;
      }
    }

    ltr.push({ text: syl, role });
    cursor += len;
  }

  const rtl = [...ltr].reverse();
  return { ltr, rtl };
}
