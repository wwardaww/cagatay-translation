import type { CompactLexicon, CompactLexiconTuple, LexiconEntry, LexiconPosCode } from '../types';

const lexiconCache = new Map<string, Promise<CompactLexicon>>();

export function toTrLower(input: string): string {
  return input
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase();
}

export function normalizeTurkishKey(input: string): string {
  return toTrLower(input)
    .replace(/[âÂ]/g, 'a')
    .replace(/[îÎ]/g, 'i')
    .replace(/[ûÛ]/g, 'u')
    .trim();
}

export function unpackLexiconEntry(
  lexicon: CompactLexicon,
  tuple: CompactLexiconTuple,
): LexiconEntry {
  const [latin, arabic, pos, gloss, mask] = tuple;
  const sourceIds: string[] = [];
  for (let bit = 0; bit < lexicon.s.length; bit++) {
    if ((mask & (1 << bit)) !== 0) {
      sourceIds.push(lexicon.s[bit]);
    }
  }
  return { latin, arabic, pos, gloss, sourceIds };
}

export async function loadCompactLexicon(url = '/data/lexicon-tr-chg.min.json'): Promise<CompactLexicon> {
  const existing = lexiconCache.get(url);
  if (existing) return existing;

  const promise = fetch(url).then(async (res) => {
    if (!res.ok) {
      throw new Error(`Failed to load Chagatai lexicon (${res.status}): ${url}`);
    }
    const parsed = (await res.json()) as CompactLexicon;
    if (!parsed || !Array.isArray(parsed.e) || typeof parsed.i !== 'object') {
      throw new Error('Invalid compact Chagatai lexicon format');
    }
    return parsed;
  });

  lexiconCache.set(url, promise);
  promise.catch(() => {
    lexiconCache.delete(url);
  });

  return promise;
}

export function lookupLexicon(
  lexicon: CompactLexicon | null | undefined,
  turkishKey: string,
  preferredPos?: LexiconPosCode[],
): LexiconEntry | null {
  if (!lexicon) return null;

  const lower = toTrLower(turkishKey).trim();
  const normalized = normalizeTurkishKey(turkishKey);
  const indices = lexicon.i[lower] ?? (normalized !== lower ? lexicon.i[normalized] : undefined);
  if (!indices || indices.length === 0) return null;

  let best: LexiconEntry | null = null;
  let bestScore = -Infinity;

  for (let rank = 0; rank < indices.length; rank++) {
    const tuple = lexicon.e[indices[rank]];
    if (!tuple) continue;
    const entry = unpackLexiconEntry(lexicon, tuple);

    let score = 0;
    if (preferredPos && preferredPos.includes(entry.pos)) {
      score += 40;
    }
    if (entry.pos === 'f') {
      score -= 25;
    }
    if (entry.arabic.length > 0) {
      score += 18;
    }
    score += entry.sourceIds.length * 4;
    // Prefer single-word lemmas for single-word queries
    if (!lower.includes(' ') && !entry.latin.includes(' ')) {
      score += 12;
    }
    score -= rank * 1.5;

    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  return best;
}
