/**
 * Unicode Old Turkic (Orkhon Runic, U+10C00–U+10C48) orthographic engine.
 *
 * Strictly follows `docs/guidelines-tr-otk.md` (§2 & §3):
 *  - Uses exact Orkhon OEK `𐰜` (U+10C1C) for ök/ük/kö/kü — NEVER U+10C30 (ORKHON OP)!
 *  - Selects back (¹) vs front (²) consonant pairs by syllable vowel harmony.
 *  - Encodes Orkhon compound runes: nt/nd (𐰦), nç (𐰨), lt/ld (𐰡), ny (𐰪), ng/ñ (𐰭),
 *    ık/kı (𐰶), ok/uk/ko/ku (𐰸), ök/ük/kö/kü (𐰜), iç/çi (𐰱).
 *  - Applies classical Orkhon vowel omission rules (final a/e always written;
 *    first-syllable rounded vowels written; initial/final ı/i always written).
 *  - Uses U+205A (`⁚` TWO DOT PUNCTUATION) as standard Orkhon word separator.
 */

export const ORKHON_WORD_SEPARATOR = '\u205A'; // ⁚

export const ORKHON_RUNES = {
  // 4 Vowel runes
  A: '\u{10C00}',  // 𐰀 a, e
  I: '\u{10C03}',  // 𐰃 ı, i
  O: '\u{10C06}',  // 𐰆 o, u
  OE: '\u{10C07}', // 𐰇 ö, ü

  // 10 Back / Front consonant pairs
  B1: '\u{10C09}', // 𐰉 b¹
  B2: '\u{10C0B}', // 𐰋 b²
  D1: '\u{10C11}', // 𐰑 d¹
  D2: '\u{10C13}', // 𐰓 d²
  G1: '\u{10C0D}', // 𐰍 g¹ / ġ
  G2: '\u{10C0F}', // 𐰏 g²
  K1: '\u{10C34}', // 𐰴 k¹ / ḳ
  K2: '\u{10C1A}', // 𐰚 k²
  L1: '\u{10C1E}', // 𐰞 l¹
  L2: '\u{10C20}', // 𐰠 l²
  N1: '\u{10C23}', // 𐰣 n¹
  N2: '\u{10C24}', // 𐰤 n²
  R1: '\u{10C3A}', // 𐰺 r¹
  R2: '\u{10C3C}', // 𐰼 r²
  S1: '\u{10C3D}', // 𐰽 s¹
  S2: '\u{10C3E}', // 𐰾 s²
  T1: '\u{10C43}', // 𐱃 t¹
  T2: '\u{10C45}', // 𐱅 t²
  Y1: '\u{10C16}', // 𐰖 y¹
  Y2: '\u{10C18}', // 𐰘 y²

  // 6 Neutral consonants
  CH: '\u{10C32}', // 𐰲 ç (č)
  M: '\u{10C22}',  // 𐰢 m
  P: '\u{10C2F}',  // 𐰯 p
  SH: '\u{10C41}', // 𐱁 ş (š)
  Z: '\u{10C14}',  // 𐰔 z
  NG: '\u{10C2D}', // 𐰭 ñ (ŋ)

  // Compound / ligature runes
  NT: '\u{10C26}',  // 𐰦 nt / nd
  NCH: '\u{10C28}', // 𐰨 nç
  LT: '\u{10C21}',  // 𐰡 lt / ld
  NY: '\u{10C2A}',  // 𐰪 ny / ń
  IQ: '\u{10C36}',  // 𐰶 ık / kı
  OQ: '\u{10C38}',  // 𐰸 ok / uk / ko / ku
  OEK: '\u{10C1C}', // 𐰜 ök / ük / kö / kü (NEVER U+10C30!)
  IC: '\u{10C31}',  // 𐰱 iç / çi
} as const;

const BACK_VOWELS = new Set(['a', 'â', 'ā', 'ı', 'o', 'u', 'û', 'ū']);
const FRONT_VOWELS = new Set(['e', 'ė', 'ä', 'i', 'î', 'ī', 'ö', 'ü']);
const ALL_VOWELS = new Set([...BACK_VOWELS, ...FRONT_VOWELS]);

function toLowerOtk(input: string): string {
  return input
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase();
}

/**
 * Determines whether the nearest vowel to position `pos` in `word` is back or front,
 * enabling accurate consonant pair selection even in disharmonic proper nouns (e.g. "İstanbul").
 */
function isBackAtPosition(word: string, pos: number, fallbackBack: boolean): boolean {
  // Check immediately following vowel first (onset takes its own syllable's vowel)
  for (let i = pos + 1; i < word.length; i += 1) {
    const ch = word[i];
    if (BACK_VOWELS.has(ch)) return true;
    if (FRONT_VOWELS.has(ch)) return false;
    // Stop after crossing a second consonant
    if (i - pos >= 2) break;
  }
  // Then check preceding vowel (coda inherits its syllable's vowel)
  for (let i = pos - 1; i >= 0; i -= 1) {
    const ch = word[i];
    if (BACK_VOWELS.has(ch)) return true;
    if (FRONT_VOWELS.has(ch)) return false;
  }
  // Fallback to forward scan anywhere in word
  for (let i = pos + 1; i < word.length; i += 1) {
    const ch = word[i];
    if (BACK_VOWELS.has(ch)) return true;
    if (FRONT_VOWELS.has(ch)) return false;
  }
  return fallbackBack;
}

function defaultHarmony(word: string): boolean {
  for (let i = word.length - 1; i >= 0; i -= 1) {
    const ch = word[i];
    if (BACK_VOWELS.has(ch)) return true;
    if (FRONT_VOWELS.has(ch)) return false;
  }
  return true;
}

export interface RunesConvertOptions {
  /** Treat as an attached suffix (uses `backVowelContext` when suffix has no explicit vowel) */
  isSuffix?: boolean;
  /** Inherited vowel harmony for suffix conversion */
  backVowelContext?: boolean;
  /** Keep word-initial a/e explicit (useful for foreign/modern proper nouns like "Arda") */
  explicitInitialAE?: boolean;
}

/**
 * Converts Old Turkic / Turkish Latin text into Unicode Orkhon Runes (U+10C00–U+10C48).
 */
export function latinToOrkhonRunes(
  latinInput: string,
  options?: RunesConvertOptions,
): string {
  const clean = latinInput.trim();
  if (!clean) return '';

  if (clean.includes(' ')) {
    return clean
      .split(/\s+/)
      .map((part) => latinToOrkhonRunes(part, options))
      .filter(Boolean)
      .join(ORKHON_WORD_SEPARATOR);
  }

  const word = toLowerOtk(clean)
    .replace(/^[-+]+|[-+]+$/g, '')
    .replace(/[āâ]/g, 'a')
    .replace(/[äė]/g, 'e')
    .replace(/[īî]/g, 'i')
    .replace(/[ūû]/g, 'u')
    .replace(/ġ/g, 'g')
    .replace(/ḳ|q/g, 'k')
    .replace(/ḫ|x/g, 'k')
    .replace(/č/g, 'ç')
    .replace(/š/g, 'ş')
    .replace(/ŋ/g, 'ñ')
    .replace(/ń/g, 'ñ')
    .replace(/ğ/g, 'g');

  if (!word) return '';

  const fallbackBack = options?.backVowelContext ?? defaultHarmony(word);
  const isSuffix = options?.isSuffix ?? false;
  const explicitInitialAE = options?.explicitInitialAE ?? false;

  let out = '';
  let vowelCount = 0;

  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    const next = word[i + 1] ?? '';
    const isFirst = i === 0 && !isSuffix;
    const isLast = i === word.length - 1;
    const back = isBackAtPosition(word, i, fallbackBack);

    // 1. Compound / ligature runes
    if (ch === 'n' && (next === 't' || next === 'd')) {
      out += ORKHON_RUNES.NT;
      i += 1;
      continue;
    }
    if (ch === 'n' && next === 'ç') {
      out += ORKHON_RUNES.NCH;
      i += 1;
      continue;
    }
    if (ch === 'l' && (next === 't' || next === 'd')) {
      out += ORKHON_RUNES.LT;
      i += 1;
      continue;
    }
    if (ch === 'n' && next === 'y') {
      out += ORKHON_RUNES.NY;
      i += 1;
      continue;
    }
    if (ch === 'n' && next === 'g') {
      out += ORKHON_RUNES.NG;
      i += 1;
      continue;
    }

    // Back ık / kı -> 𐰶
    if ((ch === 'ı' && next === 'k') || (ch === 'k' && next === 'ı' && i + 2 < word.length)) {
      out += ORKHON_RUNES.IQ;
      vowelCount += 1;
      i += 1;
      continue;
    }

    // Back ok / uk -> 𐰸 (U+10C38)
    if ((ch === 'o' || ch === 'u') && next === 'k') {
      out += ORKHON_RUNES.OQ;
      vowelCount += 1;
      i += 1;
      continue;
    }

    // Front ök / ük -> 𐰜 (U+10C1C — ORKHON OEK, NEVER U+10C30!)
    if ((ch === 'ö' || ch === 'ü') && next === 'k') {
      // If word is "türk" (ü already preceded r), handled below; here handles direct ök/ük like "kök" -> k² + ö? Wait:
      // For "kök" (k-ö-k), i=0 emits k² (𐰚), i=1 (ö+k): write 𐰇 + 𐰜 for authentic epigraphic 𐰚𐰇𐰜!
      if (vowelCount === 0) {
        out += ORKHON_RUNES.OE;
      }
      out += ORKHON_RUNES.OEK;
      vowelCount += 1;
      i += 1;
      continue;
    }

    // iç -> 𐰱
    if (ch === 'i' && next === 'ç' && isFirst) {
      out += ORKHON_RUNES.IC;
      vowelCount += 1;
      i += 1;
      continue;
    }

    // 2. Vowels with Orkhon omission rules
    if (ALL_VOWELS.has(ch)) {
      vowelCount += 1;
      if (ch === 'a' || ch === 'e') {
        if (isLast || (isFirst && explicitInitialAE)) {
          out += ORKHON_RUNES.A;
        }
      } else if (ch === 'ı' || ch === 'i') {
        if (isFirst || isLast || (!isSuffix && vowelCount === 1)) {
          out += ORKHON_RUNES.I;
        }
      } else if (ch === 'o' || ch === 'u') {
        if (isFirst || isLast || (!isSuffix && vowelCount === 1)) {
          out += ORKHON_RUNES.O;
        }
      } else if (ch === 'ö' || ch === 'ü') {
        if (isFirst || isLast || (!isSuffix && vowelCount === 1)) {
          out += ORKHON_RUNES.OE;
        }
      }
      continue;
    }

    // 3. Consonants (back/front pairs + neutrals)
    switch (ch) {
      case 'b':
      case 'v':
        out += back ? ORKHON_RUNES.B1 : ORKHON_RUNES.B2;
        break;
      case 'd':
        out += back ? ORKHON_RUNES.D1 : ORKHON_RUNES.D2;
        break;
      case 'g':
        out += back ? ORKHON_RUNES.G1 : ORKHON_RUNES.G2;
        break;
      case 'k':
        // In final position after ö/ü+r (like "türk"), use 𐰜 (U+10C1C)!
        if (!back && (word.includes('ö') || word.includes('ü')) && isLast) {
          out += ORKHON_RUNES.OEK;
        } else {
          out += back ? ORKHON_RUNES.K1 : ORKHON_RUNES.K2;
        }
        break;
      case 'h':
        out += back ? ORKHON_RUNES.K1 : ORKHON_RUNES.K2;
        break;
      case 'l':
        out += back ? ORKHON_RUNES.L1 : ORKHON_RUNES.L2;
        break;
      case 'n':
        out += back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2;
        break;
      case 'r':
        out += back ? ORKHON_RUNES.R1 : ORKHON_RUNES.R2;
        break;
      case 's':
        out += back ? ORKHON_RUNES.S1 : ORKHON_RUNES.S2;
        break;
      case 't':
        out += back ? ORKHON_RUNES.T1 : ORKHON_RUNES.T2;
        break;
      case 'y':
        out += back ? ORKHON_RUNES.Y1 : ORKHON_RUNES.Y2;
        break;
      case 'ç':
      case 'c':
        out += ORKHON_RUNES.CH;
        break;
      case 'm':
        out += ORKHON_RUNES.M;
        break;
      case 'p':
      case 'f':
        out += ORKHON_RUNES.P;
        break;
      case 'ş':
        out += ORKHON_RUNES.SH;
        break;
      case 'z':
      case 'j':
        out += ORKHON_RUNES.Z;
        break;
      case 'ñ':
        out += ORKHON_RUNES.NG;
        break;
      default:
        break;
    }
  }

  return out;
}
