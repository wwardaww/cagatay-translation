import type {
  CompactLexicon,
  MatchType,
  MorphemeRole,
  SourceSpan,
  TranslatedMorpheme,
  TranslatedWord,
} from '../../../types';
import { buildMorphemeRubySyllables, isBackHarmonic } from '../../arabicScript';
import { lookupLexicon, normalizeTurkishKey, toTrLower } from '../../lexicon';
import { latinToOrkhonRunes, ORKHON_RUNES } from './runes';

interface OtkLexeme {
  latin: string;
  runes: string;
  gloss: string;
  pos: 'n' | 'v' | 'a' | 'd' | 'p' | 'e' | 'b';
}

/**
 * Curated 8th-century Orkhon Turkic core vocabulary (Köl Tigin, Bilge Kağan,
 * Tonyukuk inscriptions & Irk Bitig; guidelines-tr-otk.md §6).
 * Strictly uses U+10C1C (`𐰜`) for ök/ük/kö/kü — NEVER U+10C30.
 */
export const OTK_CORE_WORDS: Record<string, OtkLexeme> = {
  // Core political, cosmological & cultural terms
  türk: { latin: 'türk', runes: '𐱅𐰇𐰼𐰜', gloss: 'Türk', pos: 'n' },
  millet: { latin: 'budun', runes: '𐰉𐰆𐰑𐰣', gloss: 'millet, budun', pos: 'n' },
  halk: { latin: 'budun', runes: '𐰉𐰆𐰑𐰣', gloss: 'halk, budun', pos: 'n' },
  ulus: { latin: 'budun', runes: '𐰉𐰆𐰑𐰣', gloss: 'ulus, budun', pos: 'n' },
  devlet: { latin: 'il', runes: '𐰃𐰠', gloss: 'devlet, il', pos: 'n' },
  ülke: { latin: 'il', runes: '𐰃𐰠', gloss: 'ülke, il', pos: 'n' },
  vatan: { latin: 'il', runes: '𐰃𐰠', gloss: 'vatan, il', pos: 'n' },
  il: { latin: 'il', runes: '𐰃𐰠', gloss: 'il, devlet', pos: 'n' },
  tanrı: { latin: 'teñri', runes: '𐱅𐰭𐰼𐰃', gloss: 'Tanrı, gök', pos: 'n' },
  allah: { latin: 'teñri', runes: '𐱅𐰭𐰼𐰃', gloss: 'Tanrı', pos: 'n' },
  kağan: { latin: 'kagan', runes: '𐰴𐰍𐰣', gloss: 'kağan', pos: 'n' },
  hükümdar: { latin: 'kagan', runes: '𐰴𐰍𐰣', gloss: 'hükümdar, kağan', pos: 'n' },
  padişah: { latin: 'kagan', runes: '𐰴𐰍𐰣', gloss: 'hükümdar, kağan', pos: 'n' },
  han: { latin: 'kan', runes: '𐰴𐰣', gloss: 'han', pos: 'n' },
  yasa: { latin: 'törü', runes: '𐱅𐰇𐰼𐰇', gloss: 'yasa, töre', pos: 'n' },
  kanun: { latin: 'törü', runes: '𐱅𐰇𐰼𐰇', gloss: 'kanun, töre', pos: 'n' },
  töre: { latin: 'törü', runes: '𐱅𐰇𐰼𐰇', gloss: 'töre', pos: 'n' },
  kitap: { latin: 'bitig', runes: '𐰋𐰃𐱅𐰃𐰏', gloss: 'kitap, yazı', pos: 'n' },
  yazı: { latin: 'bitig', runes: '𐰋𐰃𐱅𐰃𐰏', gloss: 'yazı, bitig', pos: 'n' },
  mektup: { latin: 'bitig', runes: '𐰋𐰃𐱅𐰃𐰏', gloss: 'mektup, yazı', pos: 'n' },
  söz: { latin: 'sab', runes: '𐰽𐰉', gloss: 'söz, sav', pos: 'n' },
  haber: { latin: 'sab', runes: '𐰽𐰉', gloss: 'haber, söz', pos: 'n' },
  gönül: { latin: 'köñül', runes: '𐰚𐰇𐰭𐰇𐰠', gloss: 'gönül', pos: 'n' },
  kalp: { latin: 'köñül', runes: '𐰚𐰇𐰭𐰇𐰠', gloss: 'kalp, gönül', pos: 'n' },
  yürek: { latin: 'yürek', runes: '𐰘𐰇𐰼𐰚', gloss: 'yürek', pos: 'n' },
  gök: { latin: 'kök', runes: '𐰚𐰇𐰜', gloss: 'gök, mavi', pos: 'n' },
  mavi: { latin: 'kök', runes: '𐰚𐰇𐰜', gloss: 'mavi, gök', pos: 'a' },
  yer: { latin: 'yer', runes: '𐰘𐰼', gloss: 'yer, toprak', pos: 'n' },
  toprak: { latin: 'yer', runes: '𐰘𐰼', gloss: 'toprak, yer', pos: 'n' },
  su: { latin: 'sub', runes: '𐰽𐰆𐰉', gloss: 'su', pos: 'n' },
  dağ: { latin: 'tag', runes: '𐱃𐰍', gloss: 'dağ', pos: 'n' },
  taş: { latin: 'taş', runes: '𐱃𐱁', gloss: 'taş', pos: 'n' },
  deniz: { latin: 'teñiz', runes: '𐱅𐰭𐰔', gloss: 'deniz', pos: 'n' },
  göl: { latin: 'köl', runes: '𐰚𐰇𐰠', gloss: 'göl', pos: 'n' },
  dil: { latin: 'til', runes: '𐱅𐰃𐰠', gloss: 'dil', pos: 'n' },
  göz: { latin: 'köz', runes: '𐰚𐰇𐰔', gloss: 'göz', pos: 'n' },
  baş: { latin: 'baş', runes: '𐰉𐱁', gloss: 'baş', pos: 'n' },
  ayak: { latin: 'adak', runes: '𐰑𐰴', gloss: 'ayak', pos: 'n' },
  gün: { latin: 'kün', runes: '𐰚𐰇𐰤', gloss: 'gün, güneş', pos: 'n' },
  güneş: { latin: 'kün', runes: '𐰚𐰇𐰤', gloss: 'güneş, gün', pos: 'n' },
  gece: { latin: 'tün', runes: '𐱅𐰇𐰤', gloss: 'gece', pos: 'n' },
  gündüz: { latin: 'küntüz', runes: '𐰚𐰇𐰦𐰇𐰔', gloss: 'gündüz', pos: 'd' },
  dün: { latin: 'tün', runes: '𐱅𐰇𐰤', gloss: 'dün, gece', pos: 'd' },
  ev: { latin: 'eb', runes: '𐰋', gloss: 'ev', pos: 'n' },
  şehir: { latin: 'balık', runes: '𐰉𐰞𐰴', gloss: 'şehir, balık', pos: 'n' },
  kent: { latin: 'balık', runes: '𐰉𐰞𐰴', gloss: 'kent, balık', pos: 'n' },
  altın: { latin: 'altun', runes: '𐰡𐰆𐰣', gloss: 'altın', pos: 'n' },
  gümüş: { latin: 'kümüş', runes: '𐰚𐰇𐰢𐱁', gloss: 'gümüş', pos: 'n' },
  demir: { latin: 'temür', runes: '𐱅𐰢𐰼', gloss: 'demir', pos: 'n' },
  bey: { latin: 'beg', runes: '𐰋𐰏', gloss: 'bey', pos: 'n' },
  er: { latin: 'er', runes: '𐰼', gloss: 'er, yiğit', pos: 'n' },
  adam: { latin: 'er', runes: '𐰼', gloss: 'adam, er', pos: 'n' },
  kişi: { latin: 'kişi', runes: '𐰚𐰃𐱁𐰃', gloss: 'kişi, insan', pos: 'n' },
  insan: { latin: 'kişi', runes: '𐰚𐰃𐱁𐰃', gloss: 'insan, kişi', pos: 'n' },
  kahraman: { latin: 'alp', runes: '𐰞𐰯', gloss: 'kahraman, alp', pos: 'a' },
  yiğit: { latin: 'alp', runes: '𐰞𐰯', gloss: 'yiğit, alp', pos: 'a' },
  alp: { latin: 'alp', runes: '𐰞𐰯', gloss: 'alp, kahraman', pos: 'a' },
  bilge: { latin: 'bilge', runes: '𐰋𐰃𐰠𐰏𐰀', gloss: 'bilge', pos: 'a' },
  akıllı: { latin: 'bilge', runes: '𐰋𐰃𐰠𐰏𐰀', gloss: 'akıllı, bilge', pos: 'a' },
  dost: { latin: 'eş', runes: '𐰾', gloss: 'dost, eş', pos: 'n' },
  arkadaş: { latin: 'adaş', runes: '𐰑𐱁', gloss: 'arkadaş, adaş', pos: 'n' },
  düşman: { latin: 'yagı', runes: '𐰖𐰍𐰃', gloss: 'düşman, yağı', pos: 'n' },
  ordu: { latin: 'sü', runes: '𐰾𐰇', gloss: 'ordu, sü', pos: 'n' },
  asker: { latin: 'sü', runes: '𐰾𐰇', gloss: 'asker, ordu', pos: 'n' },
  savaş: { latin: 'süñüş', runes: '𐰾𐰇𐰭𐰇𐱁', gloss: 'savaş', pos: 'n' },
  dünya: { latin: 'acun', runes: '𐰲𐰆𐰣', gloss: 'dünya, acun', pos: 'n' },
  zaman: { latin: 'öd', runes: '𐰇𐰓', gloss: 'zaman, öd', pos: 'n' },
  hayat: { latin: 'tiriglik', runes: '𐱅𐰃𐰼𐰏𐰠𐰚', gloss: 'hayat, dirilik', pos: 'n' },
  ebedi: { latin: 'beñgü', runes: '𐰋𐰭𐰏𐰇', gloss: 'ebedî, bengü', pos: 'a' },
  sonsuz: { latin: 'beñgü', runes: '𐰋𐰭𐰏𐰇', gloss: 'sonsuz, bengü', pos: 'a' },
  bengü: { latin: 'beñgü', runes: '𐰋𐰭𐰏𐰇', gloss: 'bengü, ebedî', pos: 'a' },
  güç: { latin: 'küç', runes: '𐰜𐰇𐰲', gloss: 'güç', pos: 'n' },
  oğul: { latin: 'ogul', runes: '𐰆𐰍𐰞', gloss: 'oğul', pos: 'n' },
  kız: { latin: 'kız', runes: '𐰶𐰔', gloss: 'kız', pos: 'n' },
  ata: { latin: 'ata', runes: '𐱃𐰀', gloss: 'ata', pos: 'n' },
  anne: { latin: 'ög', runes: '𐰇𐰏', gloss: 'anne, ög', pos: 'n' },
  ana: { latin: 'ög', runes: '𐰇𐰏', gloss: 'ana, ög', pos: 'n' },
  at: { latin: 'at', runes: '𐱃', gloss: 'at', pos: 'n' },
  ad: { latin: 'at', runes: '𐰀𐱃', gloss: 'ad, ün', pos: 'n' },
  isim: { latin: 'at', runes: '𐰀𐱃', gloss: 'isim, ad', pos: 'n' },
  ara: { latin: 'ara', runes: '𐰺𐰀', gloss: 'ara', pos: 'n' },
  yağız: { latin: 'yagız', runes: '𐰖𐰍𐰔', gloss: 'yağız, kara', pos: 'a' },
  kara: { latin: 'kara', runes: '𐰴𐰺𐰀', gloss: 'kara', pos: 'a' },
  ak: { latin: 'ak', runes: '𐰀𐰴', gloss: 'ak, beyaz', pos: 'a' },
  beyaz: { latin: 'ürüñ', runes: '𐰇𐰼𐰭', gloss: 'beyaz, ak', pos: 'a' },
  sarı: { latin: 'sarıg', runes: '𐰽𐰺𐰍', gloss: 'sarı', pos: 'a' },
  kızıl: { latin: 'kızıl', runes: '𐰶𐰔𐰞', gloss: 'kızıl', pos: 'a' },

  // Adjectives, adverbs, pronouns & postpositions
  iyi: { latin: 'edgü', runes: '𐰓𐰏𐰇', gloss: 'iyi, edgü', pos: 'a' },
  hoş: { latin: 'edgü', runes: '𐰓𐰏𐰇', gloss: 'hoş, iyi', pos: 'a' },
  güzel: { latin: 'edgü', runes: '𐰓𐰏𐰇', gloss: 'güzel, iyi', pos: 'a' },
  kötü: { latin: 'yablak', runes: '𐰖𐰉𐰞𐰴', gloss: 'kötü, yablak', pos: 'a' },
  büyük: { latin: 'ulug', runes: '𐰆𐰞𐰍', gloss: 'büyük, ulu', pos: 'a' },
  ulu: { latin: 'ulug', runes: '𐰆𐰞𐰍', gloss: 'ulu, büyük', pos: 'a' },
  küçük: { latin: 'kiçig', runes: '𐰚𐰃𐰲𐰏', gloss: 'küçük', pos: 'a' },
  yeni: { latin: 'yañı', runes: '𐰖𐰭𐰃', gloss: 'yeni', pos: 'a' },
  çok: { latin: 'öküş', runes: '𐰇𐰚𐱁', gloss: 'çok, öküş', pos: 'd' },
  az: { latin: 'az', runes: '𐰀𐰔', gloss: 'az', pos: 'd' },
  bir: { latin: 'bir', runes: '𐰋𐰃𐰼', gloss: 'bir', pos: 'a' },
  iki: { latin: 'eki', runes: '𐰚𐰃', gloss: 'iki', pos: 'a' },
  üç: { latin: 'üç', runes: '𐰇𐰲', gloss: 'üç', pos: 'a' },
  dört: { latin: 'tört', runes: '𐱅𐰇𐰼𐱅', gloss: 'dört', pos: 'a' },
  beş: { latin: 'beş', runes: '𐰋𐰾', gloss: 'beş', pos: 'a' },
  on: { latin: 'on', runes: '𐰆𐰣', gloss: 'on', pos: 'a' },
  bin: { latin: 'biñ', runes: '𐰋𐰃𐰭', gloss: 'bin', pos: 'a' },
  var: { latin: 'bar', runes: '𐰉𐰺', gloss: 'var', pos: 'a' },
  yok: { latin: 'yok', runes: '𐰖𐰸', gloss: 'yok', pos: 'a' },
  ben: { latin: 'ben', runes: '𐰋𐰤', gloss: 'ben', pos: 'p' },
  sen: { latin: 'sen', runes: '𐰾𐰤', gloss: 'sen', pos: 'p' },
  o: { latin: 'ol', runes: '𐰆𐰞', gloss: 'o, ol', pos: 'p' },
  biz: { latin: 'biz', runes: '𐰋𐰃𐰔', gloss: 'biz', pos: 'p' },
  siz: { latin: 'siz', runes: '𐰾𐰃𐰔', gloss: 'siz', pos: 'p' },
  bu: { latin: 'bu', runes: '𐰉𐰆', gloss: 'bu', pos: 'p' },
  kim: { latin: 'kem', runes: '𐰚𐰢', gloss: 'kim', pos: 'p' },
  ne: { latin: 'ne', runes: '𐰤𐰀', gloss: 'ne', pos: 'p' },
  nasıl: { latin: 'neteg', runes: '𐰤𐱅𐰏', gloss: 'nasıl, neteg', pos: 'd' },
  üstte: { latin: 'üze', runes: '𐰇𐰔𐰀', gloss: 'üstte, üze', pos: 'd' },
  altta: { latin: 'asra', runes: '𐰽𐰺𐰀', gloss: 'altta, asra', pos: 'd' },
  arasında: { latin: 'ara', runes: '𐰺𐰀', gloss: 'arasında, ara', pos: 'd' },
  gibi: { latin: 'teg', runes: '𐱅𐰏', gloss: 'gibi, teg', pos: 'e' },
  için: { latin: 'üçün', runes: '𐰇𐰲𐰇𐰤', gloss: 'için', pos: 'e' },
  ile: { latin: 'birle', runes: '𐰋𐰃𐰼𐰠𐰀', gloss: 'ile, birle', pos: 'e' },
  ve: { latin: 'takı', runes: '𐱃𐰶𐰃', gloss: 've, dahi', pos: 'b' },
  da: { latin: 'takı', runes: '𐱃𐰶𐰃', gloss: 'da, dahi', pos: 'b' },
  de: { latin: 'takı', runes: '𐱃𐰶𐰃', gloss: 'de, dahi', pos: 'b' },
  merhaba: { latin: 'esen', runes: '𐰾𐰤', gloss: 'esenlik, merhaba', pos: 'a' },
  selam: { latin: 'esen', runes: '𐰾𐰤', gloss: 'esenlik, selâm', pos: 'a' },
  hatun: { latin: 'katun', runes: '𐰴𐱃𐰆𐰣', gloss: 'hatun, katun', pos: 'n' },
  taç: { latin: 'taç', runes: '𐱃𐰲', gloss: 'taç', pos: 'n' },
  hal: { latin: 'kılık', runes: '𐰶𐰞𐰴', gloss: 'hâl, durum', pos: 'n' },
  hâl: { latin: 'kılık', runes: '𐰶𐰞𐰴', gloss: 'hâl, durum', pos: 'n' },
};

interface OtkVerbStem {
  latin: string;
  runes: string;
  gloss: string;
}

const OTK_CORE_VERBS: Record<string, OtkVerbStem> = {
  gel: { latin: 'kel', runes: '𐰚𐰠', gloss: 'gelmek' },
  git: { latin: 'bar', runes: '𐰉𐰺', gloss: 'gitmek, varmak' },
  gid: { latin: 'bar', runes: '𐰉𐰺', gloss: 'gitmek, varmak' },
  var: { latin: 'bar', runes: '𐰉𐰺', gloss: 'varmak' },
  ol: { latin: 'bol', runes: '𐰉𐰆𐰞', gloss: 'olmak' },
  ver: { latin: 'ber', runes: '𐰋𐰼', gloss: 'vermek' },
  gör: { latin: 'kör', runes: '𐰚𐰇𐰼', gloss: 'görmek' },
  bil: { latin: 'bil', runes: '𐰋𐰃𐰠', gloss: 'bilmek' },
  yaz: { latin: 'biti', runes: '𐰋𐰃𐱅𐰃', gloss: 'yazmak, bitimek' },
  oku: { latin: 'okı', runes: '𐰸𐰃', gloss: 'okumak' },
  uyu: { latin: 'udı', runes: '𐰆𐰑𐰃', gloss: 'uyumak' },
  otur: { latin: 'olur', runes: '𐰆𐰞𐰺', gloss: 'oturmak' },
  sev: { latin: 'seb', runes: '𐰾𐰋', gloss: 'sevmek' },
  yap: { latin: 'kıl', runes: '𐰶𐰞', gloss: 'yapmak, kılmak' },
  kıl: { latin: 'kıl', runes: '𐰶𐰞', gloss: 'kılmak' },
  al: { latin: 'al', runes: '𐰞', gloss: 'almak' },
  tut: { latin: 'tut', runes: '𐱃𐰆𐱃', gloss: 'tutmak' },
  koru: { latin: 'küd', runes: '𐰚𐰇𐰓', gloss: 'korumak, gütmek' },
  işit: { latin: 'işid', runes: '𐰃𐱁𐰓', gloss: 'işitmek' },
  dinle: { latin: 'işid', runes: '𐰃𐱁𐰓', gloss: 'dinlemek, işitmek' },
  koy: { latin: 'kod', runes: '𐰸𐰆𐰑', gloss: 'koymak' },
  öl: { latin: 'öl', runes: '𐰇𐰠', gloss: 'ölmek' },
  yaşa: { latin: 'yasa', runes: '𐰖𐰽𐰀', gloss: 'yaşamak' },
  doğ: { latin: 'tog', runes: '𐱃𐰆𐰍', gloss: 'doğmak' },
  dur: { latin: 'tur', runes: '𐱃𐰆𐰺', gloss: 'durmak' },
  kal: { latin: 'kal', runes: '𐰴𐰞', gloss: 'kalmak' },
  dön: { latin: 'yan', runes: '𐰖𐰣', gloss: 'dönmek' },
  savaş: { latin: 'süñüş', runes: '𐰾𐰇𐰭𐰇𐱁', gloss: 'savaşmak' },
  de: { latin: 'te', runes: '𐱅𐰀', gloss: 'demek' },
  di: { latin: 'te', runes: '𐱅𐰀', gloss: 'demek' },
  et: { latin: 'kıl', runes: '𐰶𐰞', gloss: 'etmek, kılmak' },
  ed: { latin: 'kıl', runes: '𐰶𐰞', gloss: 'etmek, kılmak' },
};

const ALL_VOWELS = new Set(['a', 'â', 'e', 'ı', 'i', 'î', 'o', 'ö', 'u', 'û', 'ü']);
const VOICELESS_END = new Set(['p', 'ç', 't', 'k', 's', 'ş', 'f', 'h']);

function endsWithVowel(word: string): boolean {
  if (!word) return false;
  return ALL_VOWELS.has(toTrLower(word[word.length - 1]));
}

function isCapitalizedWord(raw: string): boolean {
  if (!raw) return false;
  const first = raw[0];
  return first !== toTrLower(first) && first === first.toLocaleUpperCase('tr-TR');
}

function finalizeOtkWord(
  source: string,
  morphemes: Array<{ runes: string; latin: string; label: string; role: MorphemeRole }>,
  turkishGloss: string,
  matchType: MatchType,
  sourceIds: string[],
  sourceSpans: SourceSpan[],
): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  // Orkhon runes NEVER join — no ZWJ, no tatweel!
  const finalized: TranslatedMorpheme[] = morphemes.map((m) => ({
    arabic: m.runes,
    arabicDisplay: m.runes,
    latin: m.latin,
    label: m.label,
    role: m.role,
  }));

  const fullLatin = morphemes.map((m) => m.latin.replace(/^-/, '')).join('');
  const fullRunes = morphemes.map((m) => m.runes).join('');
  const { ltr, rtl } = buildMorphemeRubySyllables(fullLatin, finalized);

  return {
    word: {
      source,
      latin: fullLatin,
      arabic: fullRunes,
      trailingPunctArabic: '',
      trailingPunctLatin: '',
      turkishGloss,
      morphemes: finalized,
      syllablesLtr: ltr,
      syllablesRtl: rtl,
      matchType,
      sourceIds,
    },
    sourceSpans,
  };
}

function resolveOtkNounStem(
  stemLower: string,
  lexicon: CompactLexicon | null,
  coreOnly = false,
): { lex: OtkLexeme; sourceIds: string[] } | null {
  const norm = normalizeTurkishKey(stemLower);
  const direct = OTK_CORE_WORDS[stemLower] ?? OTK_CORE_WORDS[norm];
  if (direct) return { lex: direct, sourceIds: ['orkhon_inscriptions_pd'] };

  const candidates: string[] = [stemLower];
  const last = stemLower[stemLower.length - 1];
  const prefix = stemLower.slice(0, -1);
  if (last === 'b') candidates.push(`${prefix}p`);
  if (last === 'c') candidates.push(`${prefix}ç`);
  if (last === 'd') candidates.push(`${prefix}t`);
  if (last === 'ğ') candidates.push(`${prefix}k`);
  if (stemLower === 'gönl') candidates.push('gönül');
  if (stemLower === 'şehr') candidates.push('şehir');
  if (stemLower === 'kalb') candidates.push('kalp');
  if (stemLower === 'oğl') candidates.push('oğul');

  for (const cand of candidates) {
    if (OTK_CORE_WORDS[cand]) {
      return { lex: OTK_CORE_WORDS[cand], sourceIds: ['orkhon_inscriptions_pd'] };
    }
  }

  if (coreOnly) return null;

  if (lexicon && stemLower.length >= 3) {
    for (const cand of candidates) {
      const hit = lookupLexicon(lexicon, cand, ['n', 'a', 'd', 'p']);
      if (hit && hit.arabic && !hit.arabic.includes(' ')) {
        const cleanLatin = hit.latin.replace(/-$/, '') || cand;
        return {
          lex: {
            latin: cleanLatin,
            runes: hit.arabic,
            gloss: hit.gloss.split(',')[0].trim() || cand,
            pos: 'n',
          },
          sourceIds: hit.sourceIds.length > 0 ? hit.sourceIds : ['kaikki_otk'],
        };
      }
    }
  }

  return null;
}

function resolveOtkVerbStem(
  stemLower: string,
  lexicon: CompactLexicon | null,
): { stem: OtkVerbStem; sourceIds: string[] } | null {
  if (!stemLower) return null;
  if (OTK_CORE_VERBS[stemLower]) {
    return { stem: OTK_CORE_VERBS[stemLower], sourceIds: ['orkhon_inscriptions_pd'] };
  }

  const candidates: string[] = [stemLower];
  if (stemLower.endsWith('d')) candidates.push(`${stemLower.slice(0, -1)}t`);
  if (stemLower.endsWith('ı')) candidates.push(`${stemLower.slice(0, -1)}a`);
  if (stemLower.endsWith('i')) candidates.push(`${stemLower.slice(0, -1)}e`);
  if (stemLower.endsWith('u')) candidates.push(`${stemLower.slice(0, -1)}a`, `${stemLower.slice(0, -1)}o`);
  if (stemLower.endsWith('ü')) candidates.push(`${stemLower.slice(0, -1)}e`, `${stemLower.slice(0, -1)}ö`);

  for (const cand of candidates) {
    if (OTK_CORE_VERBS[cand]) {
      return { stem: OTK_CORE_VERBS[cand], sourceIds: ['orkhon_inscriptions_pd'] };
    }
  }

  if (lexicon) {
    for (const cand of candidates) {
      const back = isBackHarmonic(cand);
      const inf = `${cand}${back ? 'mak' : 'mek'}`;
      const hit = lookupLexicon(lexicon, inf, ['v']);
      if (hit && hit.arabic) {
        const cleanLatin = hit.latin.replace(/-$/, '');
        return {
          stem: { latin: cleanLatin, runes: hit.arabic, gloss: inf },
          sourceIds: hit.sourceIds.length > 0 ? hit.sourceIds : ['kaikki_otk'],
        };
      }
    }
  }

  return null;
}

interface ParsedOtkSuffix {
  src: string;
  latin: string;
  runes: string;
  label: string;
  role: MorphemeRole;
}

function parseOtkNominalSuffixes(
  suffixRaw: string,
  rootLatin: string,
): ParsedOtkSuffix[] | null {
  let rem = toTrLower(suffixRaw);
  const back = isBackHarmonic(rootLatin);
  const rootEndChar = toTrLower(rootLatin[rootLatin.length - 1] ?? '');
  const rootEndsVowel = endsWithVowel(rootLatin);
  const rootVoiceless = VOICELESS_END.has(rootEndChar);

  const rawSlots: Array<{ kind: 'copula' | 'case' | 'poss' | 'plural' | 'deriv'; src: string; tag: string }> = [];

  // 1. Copula (-dır/-dir/-dur/-dür/-tır/-tir/-tur/-tür)
  const copMatch = rem.match(/(d[ıiuü]r|t[ıiuü]r)$/);
  if (copMatch) {
    rawSlots.unshift({ kind: 'copula', src: copMatch[1], tag: 'copula' });
    rem = rem.slice(0, -copMatch[1].length);
  }

  // 2. Detect Modern Turkish 3SG possessive + pronominal 'n' + case (e.g. -inde, -ından, -ını, -ına)
  let has3sgPoss = false;
  const poss3CaseMatch = rem.match(
    /(s?[ıiuü])(n)(d[ae]n|t[ae]n|d[ae]|t[ae]|[ae]|[ıiuü])$/,
  );
  if (poss3CaseMatch) {
    const [full, possPart, nPart, casePart] = poss3CaseMatch;
    const caseTag = /d[ae]n|t[ae]n/.test(casePart)
      ? 'abl'
      : /d[ae]|t[ae]/.test(casePart)
        ? 'loc'
        : /[ae]/.test(casePart)
          ? 'dat'
          : 'acc';
    rawSlots.unshift({ kind: 'case', src: `${nPart}${casePart}`, tag: caseTag });
    rawSlots.unshift({ kind: 'poss', src: possPart, tag: '3sg' });
    has3sgPoss = true;
    rem = rem.slice(0, -full.length);
  } else {
    // 2b. Standalone case suffixes
    const caseRes: Array<{ re: RegExp; tag: string }> = [
      { re: /(d[ae]n|t[ae]n)$/, tag: 'abl' },
      { re: /(d[ae]|t[ae])$/, tag: 'loc' },
      { re: /(n[ıiuü]n|[ıiuü]n)$/, tag: 'gen' },
      { re: /(yl[ae]|l[ae])$/, tag: 'ins' },
      { re: /(y[ae]|[ae])$/, tag: 'dat' },
      { re: /(y[ıiuü]|n[ıiuü]|[ıiuü])$/, tag: 'acc' },
    ];

    for (const cr of caseRes) {
      const m = rem.match(cr.re);
      if (m) {
        const s = m[1];
        const before = rem.slice(0, -s.length);
        if (before.length === 0 || !/(m|n|l|s)$/.test(before) || s.length >= 2) {
          rawSlots.unshift({ kind: 'case', src: s, tag: cr.tag });
          rem = before;
          break;
        }
      }
    }

    // 3. Possessive
    const possRes: Array<{ re: RegExp; tag: string }> = [
      { re: /(l[ae]r[ıi])$/, tag: '3pl' },
      { re: /([ıiuü]?m[ıiuü]z)$/, tag: '1pl' },
      { re: /([ıiuü]?n[ıiuü]z)$/, tag: '2pl' },
      { re: /([ıiuü]?m)$/, tag: '1sg' },
      { re: /([ıiuü]?n)$/, tag: '2sg' },
      { re: /(s[ıiuü]|[ıiuü])$/, tag: '3sg' },
    ];

    for (const pr of possRes) {
      const m = rem.match(pr.re);
      if (m) {
        rawSlots.unshift({ kind: 'poss', src: m[1], tag: pr.tag });
        if (pr.tag === '3sg' || pr.tag === '3pl') has3sgPoss = true;
        rem = rem.slice(0, -m[1].length);
        break;
      }
    }
  }

  // 4. Plural (-lar / -ler)
  const plurMatch = rem.match(/(l[ae]r)$/);
  if (plurMatch) {
    rawSlots.unshift({ kind: 'plural', src: plurMatch[1], tag: 'pl' });
    rem = rem.slice(0, -plurMatch[1].length);
  }

  // 5. Derivational (+çI, +lIg, +sIz, +lIk)
  if (rem.length > 0) {
    if (/^[cç][ıiuü]$/.test(rem)) {
      rawSlots.unshift({ kind: 'deriv', src: rem, tag: 'ci' });
      rem = '';
    } else if (/^l[ıiuü]$/.test(rem)) {
      rawSlots.unshift({ kind: 'deriv', src: rem, tag: 'lig' });
      rem = '';
    } else if (/^s[ıiuü]z$/.test(rem)) {
      rawSlots.unshift({ kind: 'deriv', src: rem, tag: 'siz' });
      rem = '';
    } else if (/^l[ıiuü]k$/.test(rem)) {
      rawSlots.unshift({ kind: 'deriv', src: rem, tag: 'lik' });
      rem = '';
    }
  }

  if (rem.length > 0 || rawSlots.length === 0) return null;

  const out: ParsedOtkSuffix[] = [];
  const a = back ? 'a' : 'e';
  const iV = back ? 'ı' : 'i';
  const uV = back ? 'u' : 'ü';

  for (const slot of rawSlots) {
    if (slot.kind === 'deriv') {
      if (slot.tag === 'ci') {
        out.push({
          src: slot.src,
          latin: `-ç${iV}`,
          runes: `${ORKHON_RUNES.CH}${ORKHON_RUNES.I}`,
          label: '+çI',
          role: 'root',
        });
      } else if (slot.tag === 'lig') {
        out.push({
          src: slot.src,
          latin: `-l${iV}g`,
          runes: back ? `${ORKHON_RUNES.L1}${ORKHON_RUNES.G1}` : `${ORKHON_RUNES.L2}${ORKHON_RUNES.G2}`,
          label: '+lIg',
          role: 'root',
        });
      } else if (slot.tag === 'siz') {
        out.push({
          src: slot.src,
          latin: `-s${iV}z`,
          runes: back ? `${ORKHON_RUNES.S1}${ORKHON_RUNES.Z}` : `${ORKHON_RUNES.S2}${ORKHON_RUNES.Z}`,
          label: '+sIz',
          role: 'root',
        });
      } else {
        out.push({
          src: slot.src,
          latin: `-l${iV}k`,
          runes: back ? `${ORKHON_RUNES.L1}${ORKHON_RUNES.K1}` : `${ORKHON_RUNES.L2}${ORKHON_RUNES.K2}`,
          label: '+lIk',
          role: 'root',
        });
      }
      continue;
    }

    if (slot.kind === 'plural') {
      out.push({
        src: slot.src,
        latin: `-l${a}r`,
        runes: back ? `${ORKHON_RUNES.L1}${ORKHON_RUNES.R1}` : `${ORKHON_RUNES.L2}${ORKHON_RUNES.R2}`,
        label: 'çoğul',
        role: 'person',
      });
      continue;
    }

    if (slot.kind === 'poss') {
      if (slot.tag === '1sg') {
        out.push({
          src: slot.src,
          latin: rootEndsVowel ? '-m' : `-${iV}m`,
          runes: ORKHON_RUNES.M,
          label: 'benim',
          role: 'person',
        });
      } else if (slot.tag === '2sg') {
        out.push({
          src: slot.src,
          latin: rootEndsVowel ? '-ñ' : `-${iV}ñ`,
          runes: ORKHON_RUNES.NG,
          label: 'senin',
          role: 'person',
        });
      } else if (slot.tag === '3sg') {
        const sPrefix = rootEndsVowel ? 's' : '';
        out.push({
          src: slot.src,
          latin: `-${sPrefix}${iV}`,
          runes: rootEndsVowel
            ? `${back ? ORKHON_RUNES.S1 : ORKHON_RUNES.S2}${ORKHON_RUNES.I}`
            : ORKHON_RUNES.I,
          label: 'onun',
          role: 'person',
        });
      } else if (slot.tag === '1pl') {
        out.push({
          src: slot.src,
          latin: `-${iV}m${iV}z`,
          runes: `${ORKHON_RUNES.M}${ORKHON_RUNES.Z}`,
          label: 'bizim',
          role: 'person',
        });
      } else if (slot.tag === '2pl') {
        out.push({
          src: slot.src,
          latin: `-${iV}ñ${iV}z`,
          runes: `${ORKHON_RUNES.NG}${ORKHON_RUNES.Z}`,
          label: 'sizin',
          role: 'person',
        });
      } else {
        out.push({
          src: slot.src,
          latin: `-l${a}r${iV}`,
          runes: back
            ? `${ORKHON_RUNES.L1}${ORKHON_RUNES.R1}${ORKHON_RUNES.I}`
            : `${ORKHON_RUNES.L2}${ORKHON_RUNES.R2}${ORKHON_RUNES.I}`,
          label: 'onların',
          role: 'person',
        });
      }
      continue;
    }

    if (slot.kind === 'case') {
      // Old Turkic retains pronominal 'n' after 3SG possessive!
      if (slot.tag === 'dat') {
        if (has3sgPoss) {
          out.push({
            src: slot.src,
            latin: `-ñ${a}`,
            runes: `${ORKHON_RUNES.NG}${ORKHON_RUNES.A}`,
            label: 'yönelme',
            role: 'person',
          });
        } else {
          const useK = rootVoiceless || rootEndChar === 'l' || rootEndChar === 'r' || rootEndChar === 'n';
          const lat = `-${useK ? 'k' : 'g'}${a}`;
          const r = useK
            ? `${back ? ORKHON_RUNES.K1 : ORKHON_RUNES.K2}${ORKHON_RUNES.A}`
            : `${back ? ORKHON_RUNES.G1 : ORKHON_RUNES.G2}${ORKHON_RUNES.A}`;
          out.push({ src: slot.src, latin: lat, runes: r, label: 'yönelme', role: 'person' });
        }
      } else if (slot.tag === 'loc') {
        if (has3sgPoss) {
          out.push({
            src: slot.src,
            latin: `-nt${a}`,
            runes: `${ORKHON_RUNES.NT}${ORKHON_RUNES.A}`,
            label: 'bulunma',
            role: 'person',
          });
        } else {
          const useT = rootVoiceless || rootEndChar === 'l' || rootEndChar === 'r' || rootEndChar === 'n';
          out.push({
            src: slot.src,
            latin: `-${useT ? 't' : 'd'}${a}`,
            runes: useT
              ? `${back ? ORKHON_RUNES.T1 : ORKHON_RUNES.T2}${ORKHON_RUNES.A}`
              : `${back ? ORKHON_RUNES.D1 : ORKHON_RUNES.D2}${ORKHON_RUNES.A}`,
            label: 'bulunma',
            role: 'person',
          });
        }
      } else if (slot.tag === 'abl') {
        if (has3sgPoss) {
          out.push({
            src: slot.src,
            latin: `-nt${a}n`,
            runes: `${ORKHON_RUNES.NT}${back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2}`,
            label: 'ayrılma',
            role: 'person',
          });
        } else {
          const useT = rootVoiceless;
          out.push({
            src: slot.src,
            latin: `-${useT ? 't' : 'd'}${a}n`,
            runes: `${useT ? (back ? ORKHON_RUNES.T1 : ORKHON_RUNES.T2) : back ? ORKHON_RUNES.D1 : ORKHON_RUNES.D2}${back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2}`,
            label: 'ayrılma',
            role: 'person',
          });
        }
      } else if (slot.tag === 'acc') {
        if (has3sgPoss) {
          out.push({
            src: slot.src,
            latin: '-n',
            runes: back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2,
            label: 'belirtme',
            role: 'person',
          });
        } else if (rootEndsVowel) {
          out.push({
            src: slot.src,
            latin: `-n${iV}`,
            runes: `${back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2}${ORKHON_RUNES.I}`,
            label: 'belirtme',
            role: 'person',
          });
        } else {
          out.push({
            src: slot.src,
            latin: `-${iV}g`,
            runes: back ? ORKHON_RUNES.G1 : ORKHON_RUNES.G2,
            label: 'belirtme',
            role: 'person',
          });
        }
      } else if (slot.tag === 'gen') {
        const prefixN = rootEndsVowel || has3sgPoss;
        out.push({
          src: slot.src,
          latin: prefixN ? `-n${iV}ñ` : `-${iV}ñ`,
          runes: prefixN
            ? `${back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2}${ORKHON_RUNES.NG}`
            : ORKHON_RUNES.NG,
          label: 'ilgi',
          role: 'person',
        });
      } else {
        out.push({
          src: slot.src,
          latin: `-${iV}n`,
          runes: back ? ORKHON_RUNES.N1 : ORKHON_RUNES.N2,
          label: 'vasıta',
          role: 'person',
        });
      }
      continue;
    }

    if (slot.kind === 'copula') {
      out.push({
        src: slot.src,
        latin: `-t${uV}r`,
        runes: back
          ? `${ORKHON_RUNES.T1}${ORKHON_RUNES.O}${ORKHON_RUNES.R1}`
          : `${ORKHON_RUNES.T2}${ORKHON_RUNES.OE}${ORKHON_RUNES.R2}`,
        label: 'bildirme',
        role: 'copula',
      });
    }
  }

  return out;
}

function tryOtkVerb(
  rawWord: string,
  lexicon: CompactLexicon | null,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } | null {
  const lower = toTrLower(rawWord);

  // 1. Definite Past (-dIm / -tIm / -dIñ / -dI / -dImIz / -dIñIz / -dIlAr)
  const pastMatch = lower.match(/^(.+?)(m[ae])?([dt][ıiuü])(m|n|k|n[ıiuü]z|l[ae]r)?$/);
  if (pastMatch && pastMatch[1].length >= 2) {
    const [, stemPart, negPart, tensePart, persPart] = pastMatch;
    const resolved = resolveOtkVerbStem(stemPart, lexicon);
    if (resolved) {
      const back = isBackHarmonic(resolved.stem.latin);
      const iV = back ? 'ı' : 'i';
      const a = back ? 'a' : 'e';
      const stemVoiceless =
        VOICELESS_END.has(resolved.stem.latin[resolved.stem.latin.length - 1] ?? '') ||
        resolved.stem.latin.endsWith('r') ||
        resolved.stem.latin.endsWith('l');
      const useT = !negPart && stemVoiceless;

      const morphemes: Array<{ runes: string; latin: string; label: string; role: MorphemeRole }> = [
        {
          runes: resolved.stem.runes,
          latin: resolved.stem.latin,
          label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
          role: 'root',
        },
      ];
      const spans: SourceSpan[] = [{ text: rawWord.slice(0, stemPart.length), role: 'root' }];
      let cursor = stemPart.length;

      if (negPart) {
        morphemes.push({ runes: ORKHON_RUNES.M, latin: `-m${a}`, label: 'olumsuz', role: 'tense' });
        spans.push({ text: rawWord.slice(cursor, cursor + negPart.length), role: 'tense' });
        cursor += negPart.length;
      }

      const dRune = useT
        ? back
          ? ORKHON_RUNES.T1
          : ORKHON_RUNES.T2
        : back
          ? ORKHON_RUNES.D1
          : ORKHON_RUNES.D2;
      const dLat = useT ? 't' : 'd';

      morphemes.push({
        runes: persPart ? dRune : `${dRune}${ORKHON_RUNES.I}`,
        latin: `-${dLat}${iV}`,
        label: 'geçmiş',
        role: 'tense',
      });
      spans.push({ text: rawWord.slice(cursor, cursor + tensePart.length), role: 'tense' });
      cursor += tensePart.length;

      if (persPart) {
        if (persPart === 'm') {
          morphemes.push({ runes: ORKHON_RUNES.M, latin: '-m', label: 'ben', role: 'person' });
        } else if (persPart === 'n') {
          morphemes.push({ runes: ORKHON_RUNES.NG, latin: '-ñ', label: 'sen', role: 'person' });
        } else if (persPart === 'k') {
          morphemes.push({
            runes: `${ORKHON_RUNES.M}${ORKHON_RUNES.Z}`,
            latin: `-m${iV}z`,
            label: 'biz',
            role: 'person',
          });
        } else if (persPart.startsWith('n')) {
          morphemes.push({
            runes: `${ORKHON_RUNES.NG}${ORKHON_RUNES.Z}`,
            latin: `-ñ${iV}z`,
            label: 'siz',
            role: 'person',
          });
        } else {
          morphemes.push({
            runes: back ? `${ORKHON_RUNES.L1}${ORKHON_RUNES.R1}` : `${ORKHON_RUNES.L2}${ORKHON_RUNES.R2}`,
            latin: `-l${a}r`,
            label: 'onlar',
            role: 'person',
          });
        }
        spans.push({ text: rawWord.slice(cursor), role: 'person' });
      }

      return finalizeOtkWord(
        rawWord,
        morphemes,
        resolved.stem.gloss,
        'morphological',
        resolved.sourceIds,
        spans,
      );
    }
  }

  // 2. Evidential Past (-mış/-miş/-muş/-müş)
  const misMatch = lower.match(/^(.+?)(m[ae])?(m[ıiuü]ş)(t[ıiuü]r|[ıiuü]m|s[ıiuü]n|[ıiuü]z|s[ıiuü]n[ıiuü]z|l[ae]r)?$/);
  if (misMatch && misMatch[1].length >= 2) {
    const [, stemPart, negPart, misPart, tail] = misMatch;
    const resolved = resolveOtkVerbStem(stemPart, lexicon);
    if (resolved) {
      const back = isBackHarmonic(resolved.stem.latin);
      const iV = back ? 'ı' : 'i';
      const a = back ? 'a' : 'e';
      const morphemes: Array<{ runes: string; latin: string; label: string; role: MorphemeRole }> = [
        {
          runes: resolved.stem.runes,
          latin: resolved.stem.latin,
          label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
          role: 'root',
        },
      ];
      const spans: SourceSpan[] = [{ text: rawWord.slice(0, stemPart.length), role: 'root' }];
      let cursor = stemPart.length;

      if (negPart) {
        morphemes.push({ runes: ORKHON_RUNES.M, latin: `-m${a}`, label: 'olumsuz', role: 'tense' });
        spans.push({ text: rawWord.slice(cursor, cursor + negPart.length), role: 'tense' });
        cursor += negPart.length;
      }

      morphemes.push({
        runes: `${ORKHON_RUNES.M}${ORKHON_RUNES.SH}`,
        latin: `-m${iV}ş`,
        label: 'öğrenilen',
        role: 'tense',
      });
      spans.push({ text: rawWord.slice(cursor, cursor + misPart.length), role: 'tense' });
      cursor += misPart.length;

      if (tail) {
        if (tail.endsWith('r') && tail.startsWith('t')) {
          morphemes.push({ runes: '𐰆𐰞', latin: ' ol', label: 'bildirme', role: 'copula' });
          spans.push({ text: rawWord.slice(cursor), role: 'copula' });
        } else {
          const pRunes = tail.endsWith('m')
            ? '𐰋𐰤'
            : tail.endsWith('n')
              ? '𐰾𐰤'
              : tail.endsWith('r')
                ? back
                  ? '𐰞𐰺'
                  : '𐰠𐰼'
                : tail.startsWith('s')
                  ? '𐰾𐰃𐰔'
                  : '𐰋𐰃𐰔';
          const pLat = tail.endsWith('m')
            ? ' ben'
            : tail.endsWith('n')
              ? ' sen'
              : tail.endsWith('r')
                ? `-l${a}r`
                : tail.startsWith('s')
                  ? ' siz'
                  : ' biz';
          morphemes.push({ runes: pRunes, latin: pLat, label: 'kişi', role: 'person' });
          spans.push({ text: rawWord.slice(cursor), role: 'person' });
        }
      }

      return finalizeOtkWord(
        rawWord,
        morphemes,
        resolved.stem.gloss,
        'morphological',
        resolved.sourceIds,
        spans,
      );
    }
  }

  // 3. Present (-yor) & Aorist (-r/-ar/-er/-ır/-ir/-ur/-ür) -> Old Turkic Aorist -(I/A)r
  const presMatch = lower.match(/^(.+?)(m[ıiuü])?([ıiuü]?yor)(um|sun|uz|sunuz|lar)?$/);
  if (presMatch && presMatch[1].length >= 2) {
    const [, stemPart, negPart, yorPart, persPart] = presMatch;
    const resolved = resolveOtkVerbStem(stemPart, lexicon);
    if (resolved) {
      const back = isBackHarmonic(resolved.stem.latin);
      const iV = back ? 'ı' : 'i';
      const a = back ? 'a' : 'e';
      const morphemes: Array<{ runes: string; latin: string; label: string; role: MorphemeRole }> = [
        {
          runes: resolved.stem.runes,
          latin: resolved.stem.latin,
          label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
          role: 'root',
        },
      ];
      const spans: SourceSpan[] = [{ text: rawWord.slice(0, stemPart.length), role: 'root' }];
      let cursor = stemPart.length;

      if (negPart) {
        morphemes.push({
          runes: `${ORKHON_RUNES.M}${ORKHON_RUNES.Z}`,
          latin: `-m${a}z`,
          label: 'olumsuz geniş',
          role: 'tense',
        });
        spans.push({ text: rawWord.slice(cursor, cursor + negPart.length + yorPart.length), role: 'tense' });
        cursor += negPart.length + yorPart.length;
      } else {
        morphemes.push({
          runes: back ? ORKHON_RUNES.R1 : ORKHON_RUNES.R2,
          latin: endsWithVowel(resolved.stem.latin) ? '-r' : `-${iV}r`,
          label: 'geniş zaman',
          role: 'tense',
        });
        spans.push({ text: rawWord.slice(cursor, cursor + yorPart.length), role: 'tense' });
        cursor += yorPart.length;
      }

      if (persPart) {
        const pMap: Record<string, [string, string, string]> = {
          um: ['𐰢𐰤', 'men', 'ben'],
          sun: ['𐰾𐰤', 'sen', 'sen'],
          uz: ['𐰋𐰃𐰔', 'biz', 'biz'],
          sunuz: ['𐰾𐰃𐰔', 'siz', 'siz'],
          lar: [back ? '𐰞𐰺' : '𐰠𐰼', `-l${a}r`, 'onlar'],
        };
        const pm = pMap[persPart];
        if (pm) {
          morphemes.push({ runes: pm[0], latin: pm[1].startsWith('-') ? pm[1] : ` ${pm[1]}`, label: pm[2], role: 'person' });
          spans.push({ text: rawWord.slice(cursor), role: 'person' });
        }
      }

      return finalizeOtkWord(
        rawWord,
        morphemes,
        resolved.stem.gloss,
        'morphological',
        resolved.sourceIds,
        spans,
      );
    }
  }

  // Simple Aorist (gelir -> kelir 𐰚𐰠𐰼, olur -> bolur 𐰉𐰆𐰞𐰺, bilir -> bilir 𐰋𐰃𐰠𐰼)
  const aorMatch = lower.match(/^(.+?)([aeıiuü]?r)$/);
  if (aorMatch && aorMatch[1].length >= 2) {
    const [, stemPart, rPart] = aorMatch;
    const resolved = resolveOtkVerbStem(stemPart, lexicon);
    if (resolved) {
      const back = isBackHarmonic(resolved.stem.latin);
      const iV = back ? 'ı' : 'i';
      return finalizeOtkWord(
        rawWord,
        [
          {
            runes: resolved.stem.runes,
            latin: resolved.stem.latin,
            label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
            role: 'root',
          },
          {
            runes: back ? ORKHON_RUNES.R1 : ORKHON_RUNES.R2,
            latin: endsWithVowel(resolved.stem.latin) ? '-r' : `-${iV}r`,
            label: 'geniş zaman',
            role: 'tense',
          },
        ],
        resolved.stem.gloss,
        'morphological',
        resolved.sourceIds,
        [
          { text: rawWord.slice(0, stemPart.length), role: 'root' },
          { text: rawWord.slice(stemPart.length, stemPart.length + rPart.length), role: 'tense' },
        ],
      );
    }
  }

  return null;
}

/**
 * Translates a single Modern Turkish word into 8th-century Orkhon Old Turkic
 * with color-coded morphemes and Unicode Old Turkic runes (`U+10C00–U+10C48`).
 */
export function translateOldTurkicWord(
  rawWord: string,
  lexicon: CompactLexicon | null,
  sentenceWordIndex: number,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  // 1. Apostrophe proper nouns (Arda'ya, İstanbul'da)
  const aposIdx = rawWord.search(/['’]/);
  if (aposIdx > 0) {
    const stemRaw = rawWord.slice(0, aposIdx);
    const aposChar = rawWord[aposIdx];
    const suffixRaw = rawWord.slice(aposIdx + 1);
    const rootRunes = latinToOrkhonRunes(stemRaw, { explicitInitialAE: true });

    const parsed = suffixRaw ? parseOtkNominalSuffixes(suffixRaw, stemRaw) : null;
    if (parsed && parsed.length > 0) {
      const morphemes: Array<{ runes: string; latin: string; label: string; role: MorphemeRole }> = [
        { runes: rootRunes, latin: stemRaw, label: 'özel isim', role: 'root' },
      ];
      const spans: SourceSpan[] = [{ text: `${stemRaw}${aposChar}`, role: 'root' }];
      let cursor = aposIdx + 1;
      for (const sf of parsed) {
        morphemes.push({ runes: sf.runes, latin: sf.latin, label: sf.label, role: sf.role });
        spans.push({ text: rawWord.slice(cursor, cursor + sf.src.length), role: sf.role });
        cursor += sf.src.length;
      }
      return finalizeOtkWord(rawWord, morphemes, 'özel isim', 'proper', [], spans);
    }

    return finalizeOtkWord(
      rawWord,
      [{ runes: rootRunes, latin: rawWord, label: 'özel isim', role: 'root' }],
      'özel isim',
      'proper',
      [],
      [{ text: rawWord, role: 'root' }],
    );
  }

  const lower = toTrLower(rawWord);
  const norm = normalizeTurkishKey(rawWord);

  // 2. Direct curated Old Turkic core vocabulary
  const directCore = OTK_CORE_WORDS[lower] ?? OTK_CORE_WORDS[norm];
  if (directCore) {
    return finalizeOtkWord(
      rawWord,
      [{ runes: directCore.runes, latin: directCore.latin, label: directCore.gloss, role: 'root' }],
      directCore.gloss,
      'lexicon',
      ['orkhon_inscriptions_pd'],
      [{ text: rawWord, role: 'root' }],
    );
  }

  const directLex = lookupLexicon(lexicon, lower);
  const isMidSentenceCap = sentenceWordIndex > 0 && isCapitalizedWord(rawWord);

  if (isMidSentenceCap && !directLex) {
    const runes = latinToOrkhonRunes(rawWord, { explicitInitialAE: true });
    return finalizeOtkWord(
      rawWord,
      [{ runes, latin: rawWord, label: 'özel isim', role: 'root' }],
      'özel isim',
      'proper',
      [],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 3. Verb conjugation
  const verbRes = tryOtkVerb(rawWord, lexicon);
  if (verbRes) return verbRes;

  // 4. Nominal inflection (core stems first; protect capitalized proper names like "Arda")
  const passModes: readonly boolean[] = isCapitalizedWord(rawWord) ? [true] : [true, false];
  for (const coreOnly of passModes) {
    for (let split = lower.length - 1; split >= 2; split -= 1) {
      const stemPart = lower.slice(0, split);
      const suffixPart = lower.slice(split);
      const stemRes = resolveOtkNounStem(stemPart, lexicon, coreOnly);
      if (!stemRes) continue;
      const parsed = parseOtkNominalSuffixes(suffixPart, stemRes.lex.latin);
      if (!parsed) continue;

      const morphemes: Array<{ runes: string; latin: string; label: string; role: MorphemeRole }> = [
        {
          runes: stemRes.lex.runes,
          latin: stemRes.lex.latin,
          label: stemRes.lex.gloss,
          role: 'root',
        },
      ];
      const spans: SourceSpan[] = [{ text: rawWord.slice(0, split), role: 'root' }];
      let cursor = split;

      for (const sf of parsed) {
        morphemes.push({ runes: sf.runes, latin: sf.latin, label: sf.label, role: sf.role });
        spans.push({ text: rawWord.slice(cursor, cursor + sf.src.length), role: sf.role });
        cursor += sf.src.length;
      }

      return finalizeOtkWord(
        rawWord,
        morphemes,
        stemRes.lex.gloss,
        'morphological',
        stemRes.sourceIds,
        spans,
      );
    }
  }

  // 5. Direct 1,690-entry Old Turkic lexicon hit
  if (directLex && directLex.arabic) {
    const cleanLat = directLex.latin.replace(/-$/, '') || lower;
    const shortGloss = directLex.gloss.split(',')[0].trim() || lower;
    return finalizeOtkWord(
      rawWord,
      [{ runes: directLex.arabic, latin: cleanLat, label: shortGloss, role: 'root' }],
      shortGloss,
      'lexicon',
      directLex.sourceIds.length > 0 ? directLex.sourceIds : ['kaikki_otk'],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 6. Standalone proper noun (e.g. "Arda", "İstanbul")
  if (isCapitalizedWord(rawWord)) {
    const runes = latinToOrkhonRunes(rawWord, { explicitInitialAE: true });
    return finalizeOtkWord(
      rawWord,
      [{ runes, latin: rawWord, label: 'özel isim', role: 'root' }],
      'özel isim',
      'proper',
      [],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 7. Phonetic Orkhon rune transcription fallback
  const fallbackRunes = latinToOrkhonRunes(lower);
  return finalizeOtkWord(
    rawWord,
    [{ runes: fallbackRunes, latin: lower, label: lower, role: 'root' }],
    lower,
    'phonetic',
    [],
    [{ text: rawWord, role: 'root' }],
  );
}
