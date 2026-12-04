import type {
  CompactLexicon,
  LexiconEntry,
  MatchType,
  MorphemeRole,
  SourceSpan,
  TranslatedMorpheme,
  TranslatedWord,
} from '../types';
import {
  buildMorphemeRubySyllables,
  endsWithConnectingArabic,
  formatMorphemeArabicDisplay,
  isBackHarmonic,
  latinToChagataiArabic,
} from './arabicScript';
import { lookupLexicon, normalizeTurkishKey, toTrLower } from './lexicon';

export interface CuratedLexeme {
  latin: string;
  arabic: string;
  gloss: string;
  pos: 'n' | 'v' | 'a' | 'd' | 'p' | 'e' | 'b';
  /** Arabic/Persian loanwords without k/g take back suffixes in Classical Chagatai (Eckmann §3.1) */
  forceBackSuffix?: boolean;
  /** Explicit front override (e.g. "hâl" takes "-iñiz" as in ceviri.png "hâliñiz") */
  forceFrontSuffix?: boolean;
}

/**
 * High-frequency Classical Chagatai core vocabulary (Nevâî / Bâbür standard)
 * ensuring idiomatic everyday translations on top of the 10,489-entry scholarly lexicon.
 */
export const CORE_WORDS: Record<string, CuratedLexeme> = {
  // Greetings, adjectives & adverbs
  iyi: { latin: 'yaxşı', arabic: 'یاخشی', gloss: 'hoş, iyi', pos: 'a' },
  hoş: { latin: 'yaxşı', arabic: 'یاخشی', gloss: 'hoş, iyi', pos: 'a' },
  güzel: { latin: 'körklüg', arabic: 'کورکلوگ', gloss: 'güzel', pos: 'a' },
  büyük: { latin: 'uluġ', arabic: 'اولوغ', gloss: 'büyük, ulu', pos: 'a' },
  küçük: { latin: 'kiçik', arabic: 'کیچیک', gloss: 'küçük', pos: 'a' },
  yeni: { latin: 'yañı', arabic: 'یانگی', gloss: 'yeni', pos: 'a' },
  eski: { latin: 'köhne', arabic: 'کهنه', gloss: 'eski', pos: 'a' },
  çok: { latin: 'köp', arabic: 'کوپ', gloss: 'çok', pos: 'd' },
  az: { latin: 'az', arabic: 'آز', gloss: 'az', pos: 'd' },
  doğru: { latin: 'toġrı', arabic: 'توغری', gloss: 'doğru', pos: 'a' },
  kötü: { latin: 'yaman', arabic: 'یامان', gloss: 'kötü', pos: 'a' },
  uzun: { latin: 'uzun', arabic: 'اوزون', gloss: 'uzun', pos: 'a' },
  kısa: { latin: 'ḳısa', arabic: 'قیسا', gloss: 'kısa', pos: 'a' },
  sarı: { latin: 'sarıġ', arabic: 'ساریغ', gloss: 'sarı', pos: 'a' },
  kara: { latin: 'ḳara', arabic: 'قارا', gloss: 'kara, siyah', pos: 'a' },
  ak: { latin: 'aḳ', arabic: 'آق', gloss: 'ak, beyaz', pos: 'a' },
  beyaz: { latin: 'aḳ', arabic: 'آق', gloss: 'ak, beyaz', pos: 'a' },
  kırmızı: { latin: 'ḳızıl', arabic: 'قیزیل', gloss: 'kızıl, kırmızı', pos: 'a' },
  yarın: { latin: 'tañla', arabic: 'تانگلا', gloss: 'yarın', pos: 'd' },
  bugün: { latin: 'bu kün', arabic: 'بو کون', gloss: 'bugün', pos: 'd' },
  dün: { latin: 'tüne kün', arabic: 'تونه کون', gloss: 'dün', pos: 'd' },
  şimdi: { latin: 'emdi', arabic: 'امدی', gloss: 'şimdi', pos: 'd' },
  sonra: { latin: 'soñra', arabic: 'سونگرا', gloss: 'sonra', pos: 'd' },
  önce: { latin: 'burun', arabic: 'بورون', gloss: 'önce', pos: 'd' },
  her: { latin: 'her', arabic: 'هر', gloss: 'her', pos: 'a' },
  hiç: { latin: 'hėç', arabic: 'هیچ', gloss: 'hiç', pos: 'd' },
  merhaba: { latin: 'selām', arabic: 'سلام', gloss: 'selâm, merhaba', pos: 'n' },
  selam: { latin: 'selām', arabic: 'سلام', gloss: 'selâm', pos: 'n' },
  teşekkür: { latin: 'rahmet', arabic: 'رحمت', gloss: 'teşekkür, rahmet', pos: 'n' },
  var: { latin: 'bar', arabic: 'بار', gloss: 'var', pos: 'a' },
  yok: { latin: 'yoḳ', arabic: 'یوق', gloss: 'yok', pos: 'a' },
  değil: { latin: 'ėrmes', arabic: 'ایرمس', gloss: 'değil', pos: 'd' },

  // Question words & pronouns
  nasıl: { latin: 'neçük', arabic: 'نەچوک', gloss: 'nasıl', pos: 'd' },
  ne: { latin: 'nė', arabic: 'نی', gloss: 'ne', pos: 'p' },
  kim: { latin: 'kim', arabic: 'کیم', gloss: 'kim', pos: 'p' },
  nerede: { latin: 'ḳayda', arabic: 'قایدا', gloss: 'nerede', pos: 'd' },
  nereye: { latin: 'ḳayan', arabic: 'قایان', gloss: 'nereye', pos: 'd' },
  nereden: { latin: 'ḳaydın', arabic: 'قایدین', gloss: 'nereden', pos: 'd' },
  hangi: { latin: 'ḳaysı', arabic: 'قایسی', gloss: 'hangi', pos: 'p' },
  kaç: { latin: 'neçe', arabic: 'نەچە', gloss: 'kaç, nice', pos: 'p' },
  ben: { latin: 'men', arabic: 'مین', gloss: 'ben', pos: 'p' },
  sen: { latin: 'sen', arabic: 'سین', gloss: 'sen', pos: 'p' },
  o: { latin: 'ol', arabic: 'اول', gloss: 'o', pos: 'p' },
  biz: { latin: 'biz', arabic: 'بیز', gloss: 'biz', pos: 'p' },
  siz: { latin: 'siz', arabic: 'سیز', gloss: 'siz', pos: 'p' },
  onlar: { latin: 'alar', arabic: 'آلار', gloss: 'onlar', pos: 'p' },
  bu: { latin: 'bu', arabic: 'بو', gloss: 'bu', pos: 'p' },
  şu: { latin: 'uşol', arabic: 'اوشول', gloss: 'şu, işte o', pos: 'p' },
  kendi: { latin: 'öz', arabic: 'اوز', gloss: 'kendi, öz', pos: 'p' },
  hepsi: { latin: 'barça', arabic: 'بارچا', gloss: 'hepsi, bütün', pos: 'p' },
  bütün: { latin: 'barça', arabic: 'بارچا', gloss: 'bütün, hepsi', pos: 'a' },
  başka: { latin: 'özge', arabic: 'اوزگه', gloss: 'başka, özge', pos: 'a' },
  kimse: { latin: 'kimse', arabic: 'کیمسه', gloss: 'kimse', pos: 'p' },

  // Postpositions & conjunctions
  ve: { latin: 've', arabic: 'و', gloss: 've', pos: 'b' },
  ile: { latin: 'birle', arabic: 'بیرله', gloss: 'ile', pos: 'e' },
  için: { latin: 'üçün', arabic: 'اوچون', gloss: 'için', pos: 'e' },
  gibi: { latin: 'kibi', arabic: 'کیبی', gloss: 'gibi', pos: 'e' },
  kadar: { latin: 'tėgrü', arabic: 'تیگرو', gloss: 'kadar', pos: 'e' },
  ama: { latin: 'emmā', arabic: 'اما', gloss: 'ama, fakat', pos: 'b' },
  fakat: { latin: 'velīkin', arabic: 'ولیکن', gloss: 'fakat', pos: 'b' },
  çünkü: { latin: 'çünki', arabic: 'چونکی', gloss: 'çünkü', pos: 'b' },
  ki: { latin: 'kim', arabic: 'کیم', gloss: 'ki', pos: 'b' },
  eğer: { latin: 'eger', arabic: 'اگر', gloss: 'eğer', pos: 'b' },
  da: { latin: 'daġı', arabic: 'داغی', gloss: 'da, dahi', pos: 'b' },
  de: { latin: 'daġı', arabic: 'داغی', gloss: 'de, dahi', pos: 'b' },
  mı: { latin: 'mu', arabic: 'مو', gloss: 'mı (soru)', pos: 'e' },
  mi: { latin: 'mü', arabic: 'مو', gloss: 'mi (soru)', pos: 'e' },
  mu: { latin: 'mu', arabic: 'مو', gloss: 'mu (soru)', pos: 'e' },
  mü: { latin: 'mü', arabic: 'مو', gloss: 'mü (soru)', pos: 'e' },

  // Core nouns
  hal: { latin: 'hâl', arabic: 'حال', gloss: 'hâl', pos: 'n', forceFrontSuffix: true },
  hâl: { latin: 'hâl', arabic: 'حال', gloss: 'hâl', pos: 'n', forceFrontSuffix: true },
  gönül: { latin: 'köñül', arabic: 'کونگول', gloss: 'gönül', pos: 'n' },
  kalp: { latin: 'köñül', arabic: 'کونگول', gloss: 'gönül, kalp', pos: 'n' },
  yürek: { latin: 'yürek', arabic: 'یورک', gloss: 'yürek', pos: 'n' },
  dağ: { latin: 'taġ', arabic: 'تاغ', gloss: 'dağ', pos: 'n' },
  dil: { latin: 'til', arabic: 'تیل', gloss: 'dil', pos: 'n' },
  söz: { latin: 'söz', arabic: 'سوز', gloss: 'söz', pos: 'n' },
  kitap: { latin: 'kitāb', arabic: 'کتاب', gloss: 'kitap', pos: 'n', forceBackSuffix: true },
  dost: { latin: 'dost', arabic: 'دوست', gloss: 'dost', pos: 'n', forceBackSuffix: true },
  arkadaş: { latin: 'dost', arabic: 'دوست', gloss: 'dost, arkadaş', pos: 'n', forceBackSuffix: true },
  şehir: { latin: 'şahar', arabic: 'شهار', gloss: 'şehir', pos: 'n', forceBackSuffix: true },
  ev: { latin: 'öy', arabic: 'اوی', gloss: 'ev', pos: 'n' },
  su: { latin: 'suv', arabic: 'سو', gloss: 'su', pos: 'n' },
  yol: { latin: 'yol', arabic: 'یول', gloss: 'yol', pos: 'n' },
  göz: { latin: 'köz', arabic: 'کوز', gloss: 'göz', pos: 'n' },
  gün: { latin: 'kün', arabic: 'کون', gloss: 'gün', pos: 'n' },
  gece: { latin: 'tün', arabic: 'تون', gloss: 'gece', pos: 'n' },
  güneş: { latin: 'ḳuyaş', arabic: 'قویاش', gloss: 'güneş', pos: 'n' },
  ay: { latin: 'ay', arabic: 'آی', gloss: 'ay', pos: 'n' },
  yıldız: { latin: 'yulduz', arabic: 'یولدوز', gloss: 'yıldız', pos: 'n' },
  gök: { latin: 'kök', arabic: 'کوک', gloss: 'gök', pos: 'n' },
  yer: { latin: 'yėr', arabic: 'ییر', gloss: 'yer', pos: 'n' },
  toprak: { latin: 'tofraḳ', arabic: 'توفراق', gloss: 'toprak', pos: 'n' },
  altın: { latin: 'altun', arabic: 'آلتون', gloss: 'altın', pos: 'n' },
  bilgi: { latin: 'bilig', arabic: 'بیلیگ', gloss: 'bilgi', pos: 'n' },
  insan: { latin: 'kişi', arabic: 'کیشی', gloss: 'kişi, insan', pos: 'n' },
  kişi: { latin: 'kişi', arabic: 'کیشی', gloss: 'kişi', pos: 'n' },
  adam: { latin: 'er', arabic: 'ایر', gloss: 'er, adam', pos: 'n' },
  baba: { latin: 'ata', arabic: 'آتا', gloss: 'ata, baba', pos: 'n' },
  anne: { latin: 'ana', arabic: 'آنا', gloss: 'ana, anne', pos: 'n' },
  oğul: { latin: 'oġul', arabic: 'اوغول', gloss: 'oğul', pos: 'n' },
  kız: { latin: 'ḳız', arabic: 'قیز', gloss: 'kız', pos: 'n' },
  el: { latin: 'ėlig', arabic: 'ایلیگ', gloss: 'el', pos: 'n' },
  baş: { latin: 'baş', arabic: 'باش', gloss: 'baş', pos: 'n' },
  yüz: { latin: 'yüz', arabic: 'یوز', gloss: 'yüz', pos: 'n' },
  ağız: { latin: 'aġız', arabic: 'آغیز', gloss: 'ağız', pos: 'n' },
  ayak: { latin: 'ayaḳ', arabic: 'آیاق', gloss: 'ayak', pos: 'n' },
  kapı: { latin: 'ėşik', arabic: 'ایشیک', gloss: 'kapı, eşik', pos: 'n' },
  ağaç: { latin: 'yıġaç', arabic: 'ییغاچ', gloss: 'ağaç', pos: 'n' },
  çiçek: { latin: 'çeçek', arabic: 'چەچک', gloss: 'çiçek', pos: 'n' },
  gül: { latin: 'gül', arabic: 'گل', gloss: 'gül', pos: 'n', forceFrontSuffix: true },
  bahçe: { latin: 'bāġ', arabic: 'باغ', gloss: 'bağ, bahçe', pos: 'n' },
  kuş: { latin: 'ḳuş', arabic: 'قوش', gloss: 'kuş', pos: 'n' },
  at: { latin: 'at', arabic: 'آت', gloss: 'at', pos: 'n' },
  ateş: { latin: 'ot', arabic: 'اوت', gloss: 'ateş, ot', pos: 'n' },
  deniz: { latin: 'teñiz', arabic: 'تینگیز', gloss: 'deniz', pos: 'n' },
  dert: { latin: 'derd', arabic: 'درد', gloss: 'dert', pos: 'n' },
  aşk: { latin: 'ʿışḳ', arabic: 'عشق', gloss: 'aşk', pos: 'n', forceBackSuffix: true },
  sevgi: { latin: 'muḥabbet', arabic: 'محبت', gloss: 'sevgi, muhabbet', pos: 'n', forceBackSuffix: true },
  zaman: { latin: 'zamān', arabic: 'زمان', gloss: 'zaman', pos: 'n', forceBackSuffix: true },
  haber: { latin: 'ḫaber', arabic: 'خبر', gloss: 'haber', pos: 'n', forceBackSuffix: true },
  ad: { latin: 'at', arabic: 'آت', gloss: 'ad, isim', pos: 'n' },
  isim: { latin: 'ism', arabic: 'اسم', gloss: 'isim', pos: 'n', forceBackSuffix: true },
  kalem: { latin: 'ḳalem', arabic: 'قلم', gloss: 'kalem', pos: 'n', forceBackSuffix: true },
  mektup: { latin: 'bitik', arabic: 'بیتیک', gloss: 'mektup, yazı', pos: 'n' },
  yazı: { latin: 'bitik', arabic: 'بیتیک', gloss: 'yazı, kitap', pos: 'n' },
  iş: { latin: 'iş', arabic: 'ایش', gloss: 'iş', pos: 'n' },
  hayat: { latin: 'tiriglik', arabic: 'تیریگلیک', gloss: 'hayat, dirilik', pos: 'n' },
  dünya: { latin: 'ʿālem', arabic: 'عالم', gloss: 'dünya, âlem', pos: 'n', forceBackSuffix: true },
  hatun: { latin: 'ḫātūn', arabic: 'خاتون', gloss: 'hatun, hanım', pos: 'n', forceBackSuffix: true },
  hanım: { latin: 'ḫānım', arabic: 'خانیم', gloss: 'hanım', pos: 'n', forceBackSuffix: true },
  taç: { latin: 'tāc', arabic: 'تاج', gloss: 'taç', pos: 'n', forceBackSuffix: true },
  tac: { latin: 'tāc', arabic: 'تاج', gloss: 'taç', pos: 'n', forceBackSuffix: true },
  can: { latin: 'cān', arabic: 'جان', gloss: 'can', pos: 'n', forceBackSuffix: true },
  yurt: { latin: 'yurt', arabic: 'یورت', gloss: 'yurt', pos: 'n', forceBackSuffix: true },
  bey: { latin: 'beg', arabic: 'بیگ', gloss: 'bey', pos: 'n' },
  padişah: { latin: 'pādişāh', arabic: 'پادشاه', gloss: 'padişah', pos: 'n', forceBackSuffix: true },
  sultan: { latin: 'sulṭān', arabic: 'سلطان', gloss: 'sultan', pos: 'n', forceBackSuffix: true },
  semerkand: { latin: 'Samarḳand', arabic: 'سمرقند', gloss: 'Semerkant', pos: 'n', forceBackSuffix: true },
  semerkant: { latin: 'Samarḳand', arabic: 'سمرقند', gloss: 'Semerkant', pos: 'n', forceBackSuffix: true },
  buhara: { latin: 'Buḫārā', arabic: 'بخارا', gloss: 'Buhara', pos: 'n', forceBackSuffix: true },
  herat: { latin: 'Herāt', arabic: 'هرات', gloss: 'Herat', pos: 'n', forceBackSuffix: true },

  // Numbers
  bir: { latin: 'bir', arabic: 'بیر', gloss: 'bir', pos: 'a' },
  iki: { latin: 'ikki', arabic: 'ایکی', gloss: 'iki', pos: 'a' },
  üç: { latin: 'üç', arabic: 'اوچ', gloss: 'üç', pos: 'a' },
  dört: { latin: 'tört', arabic: 'تورت', gloss: 'dört', pos: 'a' },
  beş: { latin: 'bėş', arabic: 'بیش', gloss: 'beş', pos: 'a' },
  altı: { latin: 'altı', arabic: 'آلتی', gloss: 'altı', pos: 'a' },
  yedi: { latin: 'yėtti', arabic: 'ییتی', gloss: 'yedi', pos: 'a' },
  sekiz: { latin: 'sekkiz', arabic: 'سکیز', gloss: 'sekiz', pos: 'a' },
  dokuz: { latin: 'toḳḳuz', arabic: 'توققوز', gloss: 'dokuz', pos: 'a' },
  on: { latin: 'on', arabic: 'اون', gloss: 'on', pos: 'a' },
  bin: { latin: 'miñ', arabic: 'مینگ', gloss: 'bin', pos: 'a' },
};

/**
 * Core Turkish verb stems -> Classical Chagatai verb stems
 */
export const CORE_VERBS: Record<string, { latin: string; arabic: string; gloss: string }> = {
  gel: { latin: 'kel', arabic: 'كەل', gloss: 'gel' },
  git: { latin: 'bar', arabic: 'بار', gloss: 'git' },
  gid: { latin: 'bar', arabic: 'بار', gloss: 'git' },
  var: { latin: 'bar', arabic: 'بار', gloss: 'var' },
  ver: { latin: 'bėr', arabic: 'بیر', gloss: 'ver' },
  ol: { latin: 'bol', arabic: 'بول', gloss: 'ol' },
  gör: { latin: 'kör', arabic: 'کور', gloss: 'gör' },
  bil: { latin: 'bil', arabic: 'بیل', gloss: 'bil' },
  oku: { latin: 'oḳu', arabic: 'اوقو', gloss: 'oku' },
  yaz: { latin: 'biti', arabic: 'بیتی', gloss: 'yaz' },
  sev: { latin: 'sėv', arabic: 'سیو', gloss: 'sev' },
  al: { latin: 'al', arabic: 'آل', gloss: 'al' },
  kal: { latin: 'ḳal', arabic: 'قال', gloss: 'kal' },
  bul: { latin: 'tap', arabic: 'تاپ', gloss: 'bul' },
  söyle: { latin: 'ayt', arabic: 'آیت', gloss: 'söyle' },
  de: { latin: 'dė', arabic: 'دی', gloss: 'de' },
  di: { latin: 'dė', arabic: 'دی', gloss: 'de' },
  et: { latin: 'ėt', arabic: 'ایت', gloss: 'et' },
  ed: { latin: 'ėt', arabic: 'ایت', gloss: 'et' },
  yap: { latin: 'ḳıl', arabic: 'قیل', gloss: 'yap, kıl' },
  kıl: { latin: 'ḳıl', arabic: 'قیل', gloss: 'kıl' },
  dur: { latin: 'tur', arabic: 'تور', gloss: 'dur' },
  otur: { latin: 'oltur', arabic: 'اولتور', gloss: 'otur' },
  bak: { latin: 'baḳ', arabic: 'باق', gloss: 'bak' },
  çık: { latin: 'çıḳ', arabic: 'چیق', gloss: 'çık' },
  gir: { latin: 'kir', arabic: 'کیر', gloss: 'gir' },
  geç: { latin: 'kėç', arabic: 'کیچ', gloss: 'geç' },
  düş: { latin: 'tüş', arabic: 'توش', gloss: 'düş, in' },
  tut: { latin: 'tut', arabic: 'توت', gloss: 'tut' },
  aç: { latin: 'aç', arabic: 'آچ', gloss: 'aç' },
  açıl: { latin: 'açıl', arabic: 'آچیل', gloss: 'açıl' },
  koy: { latin: 'ḳoy', arabic: 'قوی', gloss: 'koy' },
  ye: { latin: 'yė', arabic: 'یی', gloss: 'ye' },
  iç: { latin: 'iç', arabic: 'ایچ', gloss: 'iç' },
  dinle: { latin: 'tiñla', arabic: 'تینگلا', gloss: 'dinle' },
  duy: { latin: 'ėşit', arabic: 'ایشیت', gloss: 'işit, duy' },
  işit: { latin: 'ėşit', arabic: 'ایشیت', gloss: 'işit' },
  sor: { latin: 'sor', arabic: 'سور', gloss: 'sor' },
  anla: { latin: 'añla', arabic: 'آنگلا', gloss: 'anla' },
  öğren: { latin: 'örgen', arabic: 'اورگەن', gloss: 'öğren' },
  iste: { latin: 'tile', arabic: 'تیلە', gloss: 'dile, iste' },
  dile: { latin: 'tile', arabic: 'تیلە', gloss: 'dile' },
  yürü: { latin: 'yürü', arabic: 'یورو', gloss: 'yürü' },
  koş: { latin: 'yügür', arabic: 'یوگور', gloss: 'koş' },
  bekle: { latin: 'küt', arabic: 'کوت', gloss: 'bekle' },
  gönder: { latin: 'yiber', arabic: 'ییبەر', gloss: 'gönder' },
  getir: { latin: 'kėltür', arabic: 'کیلتور', gloss: 'getir' },
  yaşa: { latin: 'yaşa', arabic: 'یاشا', gloss: 'yaşa' },
  öl: { latin: 'öl', arabic: 'اول', gloss: 'öl' },
  doğ: { latin: 'toġ', arabic: 'توغ', gloss: 'doğ' },
  uyu: { latin: 'uyu', arabic: 'اویو', gloss: 'uyu' },
  uyan: { latin: 'oyġan', arabic: 'اویغان', gloss: 'uyan' },
  konuş: { latin: 'sözleş', arabic: 'سوزلش', gloss: 'konuş' },
  sat: { latin: 'sat', arabic: 'سات', gloss: 'sat' },
  taş: { latin: 'taş', arabic: 'تاش', gloss: 'taş' },
  dön: { latin: 'yan', arabic: 'یان', gloss: 'dön' },
  kaç: { latin: 'ḳaç', arabic: 'قاچ', gloss: 'kaç' },
  kes: { latin: 'kės', arabic: 'کیس', gloss: 'kes' },
  gül: { latin: 'kül', arabic: 'کول', gloss: 'gül' },
  ağla: { latin: 'yıġla', arabic: 'ییغلا', gloss: 'ağla' },
  yazıl: { latin: 'bitil', arabic: 'بیتیل', gloss: 'yazıl' },
  okun: { latin: 'oḳun', arabic: 'اوقون', gloss: 'okun' },
  sevin: { latin: 'sėvin', arabic: 'سیوین', gloss: 'sevin' },
};

/**
 * Irregular / inflected pronoun & word forms mapped directly for instant precision.
 */
interface DirectFormSpec {
  latin: string;
  arabic: string;
  gloss: string;
  morphemes: Array<{
    arabic: string;
    latin: string;
    label: string;
    role: MorphemeRole;
  }>;
  sourceParts?: Array<{ text: string; role: MorphemeRole | 'plain' }>;
}

const DIRECT_INFLECTED_FORMS: Record<string, DirectFormSpec> = {
  benim: {
    latin: 'meniñ',
    arabic: 'منینگ',
    gloss: 'benim',
    morphemes: [
      { arabic: 'من', latin: 'men', label: 'ben', role: 'root' },
      { arabic: 'ینگ', latin: '-iñ', label: 'ilgi', role: 'person' },
    ],
  },
  senin: {
    latin: 'seniñ',
    arabic: 'سنینگ',
    gloss: 'senin',
    morphemes: [
      { arabic: 'سن', latin: 'sen', label: 'sen', role: 'root' },
      { arabic: 'ینگ', latin: '-iñ', label: 'ilgi', role: 'person' },
    ],
  },
  onun: {
    latin: 'anıñ',
    arabic: 'آنینگ',
    gloss: 'onun',
    morphemes: [
      { arabic: 'آن', latin: 'an', label: 'o', role: 'root' },
      { arabic: 'ینگ', latin: '-ıñ', label: 'ilgi', role: 'person' },
    ],
  },
  bizim: {
    latin: 'bizniñ',
    arabic: 'بیزنینگ',
    gloss: 'bizim',
    morphemes: [
      { arabic: 'بیز', latin: 'biz', label: 'biz', role: 'root' },
      { arabic: 'نینگ', latin: '-niñ', label: 'ilgi', role: 'person' },
    ],
  },
  sizin: {
    latin: 'sizniñ',
    arabic: 'سیزنینگ',
    gloss: 'sizin',
    morphemes: [
      { arabic: 'سیز', latin: 'siz', label: 'siz', role: 'root' },
      { arabic: 'نینگ', latin: '-niñ', label: 'ilgi', role: 'person' },
    ],
  },
  bana: {
    latin: 'maña',
    arabic: 'مانگا',
    gloss: 'bana',
    morphemes: [
      { arabic: 'ما', latin: 'ma', label: 'ben', role: 'root' },
      { arabic: 'نگا', latin: '-ña', label: '-a', role: 'person' },
    ],
  },
  sana: {
    latin: 'saña',
    arabic: 'سانگا',
    gloss: 'sana',
    morphemes: [
      { arabic: 'سا', latin: 'sa', label: 'sen', role: 'root' },
      { arabic: 'نگا', latin: '-ña', label: '-a', role: 'person' },
    ],
  },
  ona: {
    latin: 'aña',
    arabic: 'آنگا',
    gloss: 'ona',
    morphemes: [
      { arabic: 'آ', latin: 'a', label: 'o', role: 'root' },
      { arabic: 'نگا', latin: '-ña', label: '-a', role: 'person' },
    ],
  },
  beni: {
    latin: 'meni',
    arabic: 'مینی',
    gloss: 'beni',
    morphemes: [
      { arabic: 'مین', latin: 'men', label: 'ben', role: 'root' },
      { arabic: 'ی', latin: '-i', label: 'belirtme', role: 'person' },
    ],
  },
  seni: {
    latin: 'sini',
    arabic: 'سینی',
    gloss: 'seni',
    morphemes: [
      { arabic: 'سین', latin: 'sin', label: 'sen', role: 'root' },
      { arabic: 'ی', latin: '-i', label: 'belirtme', role: 'person' },
    ],
  },
  onu: {
    latin: 'anı',
    arabic: 'آنی',
    gloss: 'onu',
    morphemes: [
      { arabic: 'آن', latin: 'an', label: 'o', role: 'root' },
      { arabic: 'ی', latin: '-ı', label: 'belirtme', role: 'person' },
    ],
  },
  benden: {
    latin: 'mendin',
    arabic: 'میندین',
    gloss: 'benden',
    morphemes: [
      { arabic: 'مین', latin: 'men', label: 'ben', role: 'root' },
      { arabic: 'دین', latin: '-din', label: '-den', role: 'person' },
    ],
  },
  senden: {
    latin: 'sendin',
    arabic: 'سیندین',
    gloss: 'senden',
    morphemes: [
      { arabic: 'سین', latin: 'sen', label: 'sen', role: 'root' },
      { arabic: 'دین', latin: '-din', label: '-den', role: 'person' },
    ],
  },
  ondan: {
    latin: 'andın',
    arabic: 'آندین',
    gloss: 'ondan',
    morphemes: [
      { arabic: 'آن', latin: 'an', label: 'o', role: 'root' },
      { arabic: 'دین', latin: '-dın', label: '-dan', role: 'person' },
    ],
  },
  bunun: {
    latin: 'munıñ',
    arabic: 'مونینگ',
    gloss: 'bunun',
    morphemes: [
      { arabic: 'مون', latin: 'mun', label: 'bu', role: 'root' },
      { arabic: 'ینگ', latin: '-ıñ', label: 'ilgi', role: 'person' },
    ],
  },
  bunda: {
    latin: 'munda',
    arabic: 'موندا',
    gloss: 'bunda',
    morphemes: [
      { arabic: 'مون', latin: 'mun', label: 'bu', role: 'root' },
      { arabic: 'دا', latin: '-da', label: '-da', role: 'person' },
    ],
  },
  bundan: {
    latin: 'mundın',
    arabic: 'موندین',
    gloss: 'bundan',
    morphemes: [
      { arabic: 'مون', latin: 'mun', label: 'bu', role: 'root' },
      { arabic: 'دین', latin: '-dın', label: '-dan', role: 'person' },
    ],
  },
  nasılsınız: {
    latin: 'neçük siz',
    arabic: 'نەچوک سیز',
    gloss: 'nasılsınız',
    morphemes: [
      { arabic: 'نەچوک', latin: 'neçük', label: 'nasıl', role: 'root' },
      { arabic: 'سیز', latin: 'siz', label: 'siz', role: 'person' },
    ],
  },
  nasılsın: {
    latin: 'neçük sin',
    arabic: 'نەچوک سین',
    gloss: 'nasılsın',
    morphemes: [
      { arabic: 'نەچوک', latin: 'neçük', label: 'nasıl', role: 'root' },
      { arabic: 'سین', latin: 'sin', label: 'sen', role: 'person' },
    ],
  },
  teşekkürler: {
    latin: 'köp rahmet',
    arabic: 'کوپ رحمت',
    gloss: 'teşekkürler',
    morphemes: [
      { arabic: 'کوپ', latin: 'köp', label: 'çok', role: 'root' },
      { arabic: 'رحمت', latin: 'rahmet', label: 'teşekkür', role: 'root' },
    ],
  },
  günaydın: {
    latin: 'tañ hayırlı',
    arabic: 'تانگ خیرلیغ',
    gloss: 'günaydın',
    morphemes: [
      { arabic: 'تانگ', latin: 'tañ', label: 'sabah', role: 'root' },
      { arabic: 'خیرلیغ', latin: 'hayırlı', label: 'hayırlı', role: 'root' },
    ],
  },
  yoktur: {
    latin: 'yoḳtur',
    arabic: 'یوقتور',
    gloss: 'yoktur',
    morphemes: [
      { arabic: 'یوق', latin: 'yoḳ', label: 'yok', role: 'root' },
      { arabic: 'تور', latin: '-tur', label: '-tur', role: 'copula' },
    ],
  },
  vardır: {
    latin: 'bardur',
    arabic: 'باردور',
    gloss: 'vardır',
    morphemes: [
      { arabic: 'بار', latin: 'bar', label: 'var', role: 'root' },
      { arabic: 'دور', latin: '-dur', label: '-dır', role: 'copula' },
    ],
  },
};

/**
 * Multi-word Turkish phrase/idiom patterns matched before single-word analysis.
 */
export interface PhraseMatch {
  consumedWords: number;
  words: Array<{
    source: string;
    latin: string;
    arabic: string;
    turkishGloss: string;
    morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }>;
  }>;
  sourceSpans: SourceSpan[];
}

export function matchMultiWordPhrase(
  rawWords: string[],
  startIdx: number,
): PhraseMatch | null {
  const w0 = toTrLower(rawWords[startIdx] ?? '');
  const w1 = toTrLower(rawWords[startIdx + 1] ?? '');

  // "hoş geldiniz" -> yaxşı keldiñiz (exact ceviri.png layout & spans!)
  if (w0 === 'hoş' && w1 === 'geldiniz') {
    const orig0 = rawWords[startIdx];
    const orig1 = rawWords[startIdx + 1];
    return {
      consumedWords: 2,
      words: [
        {
          source: orig0,
          latin: 'yaxşı',
          arabic: 'یاخشی',
          turkishGloss: 'hoş, iyi',
          morphemes: [{ arabic: 'یاخشی', latin: 'yaxşı', label: 'iyi', role: 'root' }],
        },
        {
          source: orig1,
          latin: 'keldiñiz',
          arabic: 'كەلدينگيز',
          turkishGloss: 'geldiniz',
          morphemes: [
            { arabic: 'كەل', latin: 'kel-', label: 'gel', role: 'root' },
            { arabic: 'دي', latin: '-di', label: 'geçmiş', role: 'tense' },
            { arabic: 'نگيز', latin: '-ñiz', label: 'siz', role: 'person' },
          ],
        },
      ],
      sourceSpans: [
        { text: `${orig0} ${orig1.slice(0, 3)}`, role: 'plain' },
        { text: orig1.slice(3, 5), role: 'tense' },
        { text: orig1.slice(5), role: 'person' },
      ],
    };
  }

  // "hoş geldin" -> yaxşı keldiñ
  if (w0 === 'hoş' && w1 === 'geldin') {
    const orig0 = rawWords[startIdx];
    const orig1 = rawWords[startIdx + 1];
    return {
      consumedWords: 2,
      words: [
        {
          source: orig0,
          latin: 'yaxşı',
          arabic: 'یاخشی',
          turkishGloss: 'hoş, iyi',
          morphemes: [{ arabic: 'یاخشی', latin: 'yaxşı', label: 'iyi', role: 'root' }],
        },
        {
          source: orig1,
          latin: 'keldiñ',
          arabic: 'كەلدينگ',
          turkishGloss: 'geldin',
          morphemes: [
            { arabic: 'كەل', latin: 'kel-', label: 'gel', role: 'root' },
            { arabic: 'دي', latin: '-di', label: 'geçmiş', role: 'tense' },
            { arabic: 'نگ', latin: '-ñ', label: 'sen', role: 'person' },
          ],
        },
      ],
      sourceSpans: [
        { text: `${orig0} ${orig1.slice(0, 3)}`, role: 'plain' },
        { text: orig1.slice(3, 5), role: 'tense' },
        { text: orig1.slice(5), role: 'person' },
      ],
    };
  }

  // "teşekkür ederim" -> köp rahmet
  if (w0 === 'teşekkür' && (w1 === 'ederim' || w1 === 'ediyorum')) {
    const orig0 = rawWords[startIdx];
    const orig1 = rawWords[startIdx + 1];
    return {
      consumedWords: 2,
      words: [
        {
          source: orig0,
          latin: 'köp',
          arabic: 'کوپ',
          turkishGloss: 'çok',
          morphemes: [{ arabic: 'کوپ', latin: 'köp', label: 'çok', role: 'root' }],
        },
        {
          source: orig1,
          latin: 'rahmet',
          arabic: 'رحمت',
          turkishGloss: 'teşekkür',
          morphemes: [{ arabic: 'رحمت', latin: 'rahmet', label: 'rahmet', role: 'root' }],
        },
      ],
      sourceSpans: [{ text: `${orig0} ${orig1}`, role: 'plain' }],
    };
  }

  // "ne kadar" -> neçe
  if (w0 === 'ne' && w1 === 'kadar') {
    const orig0 = rawWords[startIdx];
    const orig1 = rawWords[startIdx + 1];
    return {
      consumedWords: 2,
      words: [
        {
          source: `${orig0} ${orig1}`,
          latin: 'neçe',
          arabic: 'نەچە',
          turkishGloss: 'ne kadar',
          morphemes: [{ arabic: 'نەچە', latin: 'neçe', label: 'ne kadar', role: 'root' }],
        },
      ],
      sourceSpans: [{ text: `${orig0} ${orig1}`, role: 'plain' }],
    };
  }

  // "hoşça kal" / "hoşça kalın"
  if (w0 === 'hoşça' && (w1 === 'kal' || w1 === 'kalın')) {
    const orig0 = rawWords[startIdx];
    const orig1 = rawWords[startIdx + 1];
    const plural = w1 === 'kalın';
    return {
      consumedWords: 2,
      words: [
        {
          source: orig0,
          latin: 'yaxşı',
          arabic: 'یاخشی',
          turkishGloss: 'hoşça, iyi',
          morphemes: [{ arabic: 'یاخشی', latin: 'yaxşı', label: 'iyi', role: 'root' }],
        },
        {
          source: orig1,
          latin: plural ? 'ḳalıñ' : 'ḳal',
          arabic: plural ? 'قالینگ' : 'قال',
          turkishGloss: plural ? 'kalın' : 'kal',
          morphemes: plural
            ? [
                { arabic: 'قال', latin: 'ḳal-', label: 'kal', role: 'root' },
                { arabic: 'ینگ', latin: '-ıñ', label: 'siz', role: 'person' },
              ]
            : [{ arabic: 'قال', latin: 'ḳal', label: 'kal', role: 'root' }],
        },
      ],
      sourceSpans: plural
        ? [
            { text: `${orig0} ${orig1.slice(0, 3)}`, role: 'plain' },
            { text: orig1.slice(3), role: 'person' },
          ]
        : [{ text: `${orig0} ${orig1}`, role: 'plain' }],
    };
  }

  return null;
}

const HARD_CONSONANTS = new Set(['f', 's', 't', 'k', 'ç', 'ş', 'h', 'p', 'ḳ', 'q', 'x', 'ḫ']);
const VOWELS_TR = new Set(['a', 'â', 'ā', 'e', 'ė', 'ı', 'i', 'î', 'ī', 'o', 'ö', 'u', 'û', 'ū', 'ü']);

function endsWithHardConsonant(word: string): boolean {
  const last = word.slice(-1).toLowerCase();
  return HARD_CONSONANTS.has(last);
}

function endsWithVowel(word: string): boolean {
  const last = word.slice(-1).toLowerCase();
  return VOWELS_TR.has(last);
}

function lastVowel(word: string): string {
  const lower = word.toLowerCase();
  for (let i = lower.length - 1; i >= 0; i--) {
    if (VOWELS_TR.has(lower[i])) return lower[i];
  }
  return 'a';
}

function isRounded(word: string): boolean {
  const v = lastVowel(word);
  return v === 'o' || v === 'ö' || v === 'u' || v === 'û' || v === 'ū' || v === 'ü';
}

function isBack(word: string, forceBack?: boolean, forceFront?: boolean): boolean {
  if (forceFront) return false;
  if (forceBack) return true;
  return isBackHarmonic(word);
}

/**
 * Generates candidate Turkish uninflected noun stems from a potentially softened
 * or vowel-dropped stem (e.g. "kitab" -> ["kitab", "kitap"], "gönl" -> ["gönl", "gönül"]).
 */
function nounStemCandidates(stem: string): string[] {
  const cands = [stem];
  const last = stem.slice(-1);
  if (last === 'b') cands.push(stem.slice(0, -1) + 'p');
  if (last === 'c') cands.push(stem.slice(0, -1) + 'ç');
  if (last === 'd') cands.push(stem.slice(0, -1) + 't');
  if (last === 'ğ') {
    cands.push(stem.slice(0, -1) + 'k');
    cands.push(stem.slice(0, -1) + 'g');
  }

  // Common Turkish vowel-drop stems
  const vowelDropMap: Record<string, string> = {
    gönl: 'gönül',
    şehr: 'şehir',
    ağz: 'ağız',
    oğl: 'oğul',
    burn: 'burun',
    aklı: 'akıl',
    akl: 'akıl',
    vakt: 'vakit',
    fikr: 'fikir',
    ömr: 'ömür',
    hükm: 'hüküm',
    ism: 'isim',
    resm: 'resim',
    şekl: 'şekil',
    karn: 'karın',
    boyn: 'boyun',
    göğs: 'göğüs',
  };
  if (vowelDropMap[stem]) {
    cands.unshift(vowelDropMap[stem]);
  }
  return cands;
}

/**
 * Generates candidate Turkish verb infinitive keys for lexicon lookup (e.g. "gid" -> "gitmek").
 */
function verbStemCandidates(stem: string): string[] {
  const cands = [stem];
  if (stem === 'gid') cands.unshift('git');
  if (stem === 'ed') cands.unshift('et');
  if (stem === 'did') cands.unshift('de');
  if (stem.endsWith('d')) cands.push(stem.slice(0, -1) + 't');
  // Narrowed vowel before -yor: e.g. "bekli" -> "bekle", "söylü" -> "söyle", "anlı" -> "anla", "arı" -> "ara"
  if (stem.endsWith('ı')) cands.push(stem.slice(0, -1) + 'a');
  if (stem.endsWith('i')) cands.push(stem.slice(0, -1) + 'e');
  if (stem.endsWith('u')) cands.push(stem.slice(0, -1) + 'a', stem.slice(0, -1) + 'o');
  if (stem.endsWith('ü')) cands.push(stem.slice(0, -1) + 'e', stem.slice(0, -1) + 'ö');
  return cands;
}

function stripInfinitive(chagataiInfinitive: string): string {
  return chagataiInfinitive
    .replace(/(maḳ|maq|mak|mek|mäk)$/i, '')
    .trim();
}

function stripArabicInfinitive(arabicInfinitive: string): string {
  // Classical Chagatai infinitives end in ماق / مک / ماک
  return arabicInfinitive
    .replace(/(ماق|ماک|مک|مك)$/u, '')
    .trim();
}

interface ResolvedRoot {
  latin: string;
  arabic: string;
  gloss: string;
  matchType: 'lexicon' | 'morphological' | 'phonetic';
  sourceIds: string[];
  forceBackSuffix?: boolean;
  forceFrontSuffix?: boolean;
}

function resolveVerbStem(
  trStem: string,
  lexicon: CompactLexicon | null | undefined,
): ResolvedRoot | null {
  for (const cand of verbStemCandidates(trStem)) {
    const core = CORE_VERBS[cand];
    if (core) {
      return {
        latin: core.latin,
        arabic: core.arabic,
        gloss: core.gloss,
        matchType: 'lexicon',
        sourceIds: ['rahimi_2016', 'turgut_2010'],
      };
    }

    if (lexicon) {
      const back = isBackHarmonic(cand);
      const infKey = cand + (back ? 'mak' : 'mek');
      const entry = lookupLexicon(lexicon, infKey, ['v']);
      if (entry) {
        const chgStem = stripInfinitive(entry.latin.split(/[\/,]/)[0].trim());
        if (chgStem.length >= 1) {
          const arBase = entry.arabic
            ? stripArabicInfinitive(entry.arabic.split(/[،,\/]/)[0].trim())
            : '';
          return {
            latin: chgStem,
            arabic: arBase || latinToChagataiArabic(chgStem),
            gloss: cand,
            matchType: 'lexicon',
            sourceIds: entry.sourceIds,
          };
        }
      }
    }
  }
  return null;
}

function resolveNounStem(
  trStem: string,
  lexicon: CompactLexicon | null | undefined,
): ResolvedRoot | null {
  for (const cand of nounStemCandidates(trStem)) {
    const core = CORE_WORDS[cand];
    if (core) {
      return {
        latin: core.latin,
        arabic: core.arabic,
        gloss: core.gloss,
        matchType: 'lexicon',
        sourceIds: ['rahimi_2016', 'ucar_2011'],
        forceBackSuffix: core.forceBackSuffix,
        forceFrontSuffix: core.forceFrontSuffix,
      };
    }

    const entry: LexiconEntry | null = lookupLexicon(lexicon, cand, ['n', 'a', 'd', 'p', 'e', 'b']);
    if (entry && entry.pos !== 'v') {
      const primaryLatin = entry.latin.split(/[\/,]/)[0].trim();
      const primaryArabic = entry.arabic
        ? entry.arabic.split(/[،,\/]/)[0].trim()
        : latinToChagataiArabic(primaryLatin);
      return {
        latin: primaryLatin,
        arabic: primaryArabic || latinToChagataiArabic(primaryLatin),
        gloss: cand,
        matchType: 'lexicon',
        sourceIds: entry.sourceIds,
      };
    }
  }
  return null;
}

/**
 * Oğuz (Modern Turkish) -> Karluk (Classical Chagatai) phonological fallback
 * for any stem absent from both core vocabulary and the 10,489-entry lexicon.
 */
function phoneticFallbackStem(trWord: string, isProperNoun: boolean): ResolvedRoot {
  if (isProperNoun) {
    return {
      latin: trWord,
      arabic: latinToChagataiArabic(trWord),
      gloss: trWord,
      matchType: 'phonetic',
      sourceIds: [],
    };
  }

  let chg = toTrLower(trWord);
  if (chg.startsWith('d') && chg.length > 2) {
    chg = 't' + chg.slice(1);
  } else if (chg.startsWith('g') && chg.length > 2) {
    chg = 'k' + chg.slice(1);
  }
  chg = chg.replace(/ğ/g, 'ġ');
  if (isBackHarmonic(chg)) {
    chg = chg.replace(/k/g, 'ḳ');
  }

  return {
    latin: chg,
    arabic: latinToChagataiArabic(chg),
    gloss: toTrLower(trWord),
    matchType: 'phonetic',
    sourceIds: [],
  };
}

function finalizeMorphemes(
  raw: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }>,
): TranslatedMorpheme[] {
  return raw.map((item, idx) => {
    const prev = idx > 0 ? raw[idx - 1] : null;
    const next = idx < raw.length - 1 ? raw[idx + 1] : null;
    const connectsRight = prev !== null && endsWithConnectingArabic(prev.arabic);
    const connectsLeft = next !== null && endsWithConnectingArabic(item.arabic);
    return {
      arabic: item.arabic,
      arabicDisplay: formatMorphemeArabicDisplay(item.arabic, connectsRight, connectsLeft),
      latin: item.latin,
      label: item.label,
      role: item.role,
    };
  });
}

function makeWordResult(params: {
  source: string;
  latin: string;
  arabic: string;
  turkishGloss: string;
  rawMorphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }>;
  matchType: MatchType;
  sourceIds: string[];
  sourceSpans: SourceSpan[];
}): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  const morphemes = finalizeMorphemes(params.rawMorphemes);
  const { ltr, rtl } = buildMorphemeRubySyllables(params.latin, morphemes);
  return {
    word: {
      source: params.source,
      latin: params.latin,
      arabic: params.arabic,
      trailingPunctArabic: '',
      trailingPunctLatin: '',
      turkishGloss: params.turkishGloss,
      morphemes,
      syllablesLtr: ltr,
      syllablesRtl: rtl,
      matchType: params.matchType,
      sourceIds: params.sourceIds,
    },
    sourceSpans: params.sourceSpans,
  };
}

interface ParsedSuffix {
  trText: string;
  role: MorphemeRole;
  kind:
    | 'copula'
    | 'verb_person'
    | 'verb_tense'
    | 'verb_neg'
    | 'noun_case'
    | 'noun_poss'
    | 'noun_plural';
  meta: string;
}

/**
 * Attempts to analyze a Turkish inflected verb word (e.g. "gidiyorum", "okudum", "geleceğiz", "gelmişler").
 */
function tryAnalyzeVerb(
  origWord: string,
  lexicon: CompactLexicon | null | undefined,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } | null {
  const lower = toTrLower(origWord);
  if (lower.length < 3) return null;

  // Patterns ordered longest-first to avoid partial mis-strips
  type VerbPattern = {
    re: RegExp;
    tense: 'past' | 'pres' | 'fut' | 'evid' | 'aor' | 'aor_neg' | 'cond';
    person: '1s' | '2s' | '3s' | '1p' | '2p' | '3p';
  };

  const patterns: VerbPattern[] = [
    // Şimdiki zaman (-Iyor + person)
    { re: /^(.*?)(m[ıiuü])?([ıiuü]?yor)(sunuz)$/, tense: 'pres', person: '2p' },
    { re: /^(.*?)(m[ıiuü])?([ıiuü]?yor)(uz)$/, tense: 'pres', person: '1p' },
    { re: /^(.*?)(m[ıiuü])?([ıiuü]?yor)(sun)$/, tense: 'pres', person: '2s' },
    { re: /^(.*?)(m[ıiuü])?([ıiuü]?yor)(um)$/, tense: 'pres', person: '1s' },
    { re: /^(.*?)(m[ıiuü])?([ıiuü]?yor)(lar)$/, tense: 'pres', person: '3p' },
    { re: /^(.*?)(m[ıiuü])?([ıiuü]?yor)()$/, tense: 'pres', person: '3s' },

    // Gelecek zaman (-(y)AcAk / -(y)AcAğ + person)
    { re: /^(.*?)(m[ae])?(y?[ae]c[ae]k)(s[ıi]n[ıi]z)$/, tense: 'fut', person: '2p' },
    { re: /^(.*?)(m[ae])?(y?[ae]c[ae]ğ)([ıi]z)$/, tense: 'fut', person: '1p' },
    { re: /^(.*?)(m[ae])?(y?[ae]c[ae]k)(s[ıi]n)$/, tense: 'fut', person: '2s' },
    { re: /^(.*?)(m[ae])?(y?[ae]c[ae]ğ)([ıi]m)$/, tense: 'fut', person: '1s' },
    { re: /^(.*?)(m[ae])?(y?[ae]c[ae]k)(l[ae]r)$/, tense: 'fut', person: '3p' },
    { re: /^(.*?)(m[ae])?(y?[ae]c[ae]k)()$/, tense: 'fut', person: '3s' },

    // Öğrenilen geçmiş (-mIş + person)
    { re: /^(.*?)(m[ae])?(m[ıiuü]ş)(s[ıiuü]n[ıiuü]z)$/, tense: 'evid', person: '2p' },
    { re: /^(.*?)(m[ae])?(m[ıiuü]ş)([ıiuü]z)$/, tense: 'evid', person: '1p' },
    { re: /^(.*?)(m[ae])?(m[ıiuü]ş)(s[ıiuü]n)$/, tense: 'evid', person: '2s' },
    { re: /^(.*?)(m[ae])?(m[ıiuü]ş)([ıiuü]m)$/, tense: 'evid', person: '1s' },
    { re: /^(.*?)(m[ae])?(m[ıiuü]ş)(l[ae]r)$/, tense: 'evid', person: '3p' },
    { re: /^(.*?)(m[ae])?(m[ıiuü]ş)()$/, tense: 'evid', person: '3s' },

    // Görülen geçmiş (-dI/-tI + person)
    { re: /^(.*?)(m[ae])?([dt][ıiuü])(n[ıiuü]z)$/, tense: 'past', person: '2p' },
    { re: /^(.*?)(m[ae])?([dt][ıiuü])(l[ae]r)$/, tense: 'past', person: '3p' },
    { re: /^(.*?)(m[ae])?([dt][ıiuü])(k)$/, tense: 'past', person: '1p' },
    { re: /^(.*?)(m[ae])?([dt][ıiuü])(m)$/, tense: 'past', person: '1s' },
    { re: /^(.*?)(m[ae])?([dt][ıiuü])(n)$/, tense: 'past', person: '2s' },
    { re: /^(.*?)(m[ae])?([dt][ıiuü])()$/, tense: 'past', person: '3s' },

    // Geniş zaman olumsuz (-mAz / -mAm)
    { re: /^(.*?)()(m[ae]z)(s[ıi]n[ıi]z)$/, tense: 'aor_neg', person: '2p' },
    { re: /^(.*?)()(m[ae]z)(s[ıi]n)$/, tense: 'aor_neg', person: '2s' },
    { re: /^(.*?)()(m[ae]z)(l[ae]r)$/, tense: 'aor_neg', person: '3p' },
    { re: /^(.*?)()(m[ae]z)()$/, tense: 'aor_neg', person: '3s' },
    { re: /^(.*?)()(m[ae])(m)$/, tense: 'aor_neg', person: '1s' },

    // Şart (-sA + person)
    { re: /^(.*?)(m[ae])?(s[ae])(n[ıi]z)$/, tense: 'cond', person: '2p' },
    { re: /^(.*?)(m[ae])?(s[ae])(l[ae]r)$/, tense: 'cond', person: '3p' },
    { re: /^(.*?)(m[ae])?(s[ae])(k)$/, tense: 'cond', person: '1p' },
    { re: /^(.*?)(m[ae])?(s[ae])(m)$/, tense: 'cond', person: '1s' },
    { re: /^(.*?)(m[ae])?(s[ae])(n)$/, tense: 'cond', person: '2s' },
    { re: /^(.*?)(m[ae])?(s[ae])()$/, tense: 'cond', person: '3s' },

    // Geniş zaman olumlu (-(A/I)r + person)
    { re: /^(.*?)()([aeıiuü]?r)(s[ıiuü]n[ıiuü]z)$/, tense: 'aor', person: '2p' },
    { re: /^(.*?)()([aeıiuü]?r)([ıiuü]z)$/, tense: 'aor', person: '1p' },
    { re: /^(.*?)()([aeıiuü]?r)(s[ıiuü]n)$/, tense: 'aor', person: '2s' },
    { re: /^(.*?)()([aeıiuü]?r)([ıiuü]m)$/, tense: 'aor', person: '1s' },
    { re: /^(.*?)()([aeıiuü]?r)(l[ae]r)$/, tense: 'aor', person: '3p' },
  ];

  for (const pat of patterns) {
    const m = lower.match(pat.re);
    if (!m) continue;
    const rawStem = m[1];
    const negPart = m[2] ?? '';
    const tensePart = m[3] ?? '';

    if (rawStem.length < 2) continue;

    // Resolve verb stem (strictly requires a real verb match so nouns like "şehirde" aren't misread)
    const root = resolveVerbStem(rawStem, lexicon);
    if (!root) continue;

    const back = isBackHarmonic(root.latin);
    const hard = endsWithHardConsonant(root.latin);
    const vowelEnd = endsWithVowel(root.latin);
    const rounded = isRounded(root.latin);

    const rawMorphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
      {
        arabic: root.arabic,
        latin: `${root.latin}-`,
        label: root.gloss,
        role: 'root',
      },
    ];

    let fullLatin = root.latin;
    let fullArabic = root.arabic;

    // Negation morpheme (when separate from aor_neg)
    const hasNeg = negPart.length > 0;
    if (hasNeg && pat.tense !== 'aor_neg') {
      const negLat = back ? 'ma' : 'me';
      const negAr = back ? 'ما' : 'مە';
      rawMorphemes.push({
        arabic: negAr,
        latin: `-${negLat}`,
        label: 'olumsuz',
        role: 'tense',
      });
      fullLatin += negLat;
      fullArabic += negAr;
    }

    // Tense / Aspect morpheme
    let tenseLat = '';
    let tenseAr = '';
    let tenseLabel = '';
    const effectiveHard = hasNeg ? false : hard;
    const effectiveVowelEnd = hasNeg ? true : vowelEnd;

    switch (pat.tense) {
      case 'past': {
        const d = effectiveHard ? 't' : 'd';
        const dAr = effectiveHard ? 'ت' : 'د';
        if (pat.person === '1p') {
          // Classical Chagatai 1PL past is ALWAYS rounded: -duḳ / -dük (Eckmann §5.2.A)
          tenseLat = back ? `${d}u` : `${d}ü`;
          tenseAr = `${dAr}و`;
        } else if (rounded && (pat.person === '1s' || pat.person === '2s' || pat.person === '2p')) {
          tenseLat = back ? `${d}u` : `${d}ü`;
          tenseAr = `${dAr}و`;
        } else {
          tenseLat = back ? `${d}ı` : `${d}i`;
          tenseAr = `${dAr}ي`;
        }
        tenseLabel = 'geçmiş';
        break;
      }
      case 'pres': {
        if (hasNeg) {
          tenseLat = 'ydur';
          tenseAr = 'یدور';
        } else if (effectiveVowelEnd) {
          tenseLat = back ? 'ydur' : 'ydür';
          tenseAr = 'یدور';
        } else {
          tenseLat = back ? 'adur' : 'edür';
          tenseAr = back ? 'ادور' : 'ەدور';
        }
        tenseLabel = 'şimdiki';
        break;
      }
      case 'fut': {
        if (back) {
          tenseLat = effectiveHard ? 'ḳay' : 'ġay';
          tenseAr = effectiveHard ? 'قای' : 'غای';
        } else {
          tenseLat = effectiveHard ? 'key' : 'gey';
          tenseAr = effectiveHard ? 'کەی' : 'گەی';
        }
        tenseLabel = 'gelecek';
        break;
      }
      case 'evid': {
        tenseLat = back ? 'mış' : 'miş';
        tenseAr = 'میش';
        tenseLabel = 'duyulan';
        break;
      }
      case 'aor': {
        if (effectiveVowelEnd) {
          tenseLat = 'r';
          tenseAr = 'ر';
        } else {
          tenseLat = back ? 'ur' : 'ür';
          tenseAr = 'ور';
        }
        tenseLabel = 'geniş';
        break;
      }
      case 'aor_neg': {
        tenseLat = back ? 'mas' : 'mes';
        tenseAr = back ? 'ماس' : 'مەس';
        tenseLabel = 'olumsuz';
        break;
      }
      case 'cond': {
        tenseLat = back ? 'sa' : 'se';
        tenseAr = back ? 'سا' : 'سە';
        tenseLabel = 'şart';
        break;
      }
    }

    if (tenseLat) {
      rawMorphemes.push({
        arabic: tenseAr,
        latin: `-${tenseLat}`,
        label: tenseLabel,
        role: 'tense',
      });
      fullLatin += tenseLat;
      fullArabic += tenseAr;
    }

    // Person morpheme
    const isPossessivePerson = pat.tense === 'past' || pat.tense === 'cond';
    let persLat = '';
    let persAr = '';
    let persLabel = '';

    switch (pat.person) {
      case '1s':
        persLat = isPossessivePerson ? 'm' : 'min';
        persAr = isPossessivePerson ? 'م' : 'مین';
        persLabel = 'ben';
        break;
      case '2s':
        persLat = isPossessivePerson ? 'ñ' : 'sin';
        persAr = isPossessivePerson ? 'نگ' : 'سین';
        persLabel = 'sen';
        break;
      case '1p':
        persLat = isPossessivePerson ? (back ? 'ḳ' : 'k') : 'biz';
        persAr = isPossessivePerson ? (back ? 'ق' : 'ک') : 'بیز';
        persLabel = 'biz';
        break;
      case '2p':
        if (isPossessivePerson) {
          persLat = back ? 'ñız' : 'ñiz';
          persAr = 'نگيز';
        } else {
          persLat = 'siz';
          persAr = 'سیز';
        }
        persLabel = 'siz';
        break;
      case '3p':
        persLat = back ? 'lar' : 'ler';
        persAr = back ? 'لار' : 'لەر';
        persLabel = 'onlar';
        break;
      case '3s':
        break;
    }

    if (persLat) {
      rawMorphemes.push({
        arabic: persAr,
        latin: `-${persLat}`,
        label: persLabel,
        role: 'person',
      });
      fullLatin += persLat;
      fullArabic += persAr;
    }

    // Build source highlight spans matching original casing
    const stemLen = rawStem.length;
    const tenseStart = stemLen;
    const tenseEnd = stemLen + negPart.length + tensePart.length;
    const sourceSpans: SourceSpan[] = [
      { text: origWord.slice(0, tenseStart), role: 'plain' },
    ];
    if (tenseEnd > tenseStart) {
      sourceSpans.push({ text: origWord.slice(tenseStart, tenseEnd), role: 'tense' });
    }
    if (tenseEnd < origWord.length) {
      sourceSpans.push({ text: origWord.slice(tenseEnd), role: 'person' });
    }

    return makeWordResult({
      source: origWord,
      latin: fullLatin,
      arabic: fullArabic,
      turkishGloss: toTrLower(origWord),
      rawMorphemes,
      matchType: 'morphological',
      sourceIds: root.sourceIds,
      sourceSpans,
    });
  }

  return null;
}

/**
 * Curated historical place & person names with classical Chagatai spellings.
 */
const HISTORICAL_PROPER_NOUNS: Record<
  string,
  { latin: string; arabic: string; gloss: string; forceBackSuffix?: boolean; forceFrontSuffix?: boolean }
> = {
  semerkant: { latin: 'Samarḳand', arabic: 'سمرقند', gloss: 'Semerkant', forceBackSuffix: true },
  semerkand: { latin: 'Samarḳand', arabic: 'سمرقند', gloss: 'Semerkant', forceBackSuffix: true },
  buhara: { latin: 'Buḫārā', arabic: 'بخارا', gloss: 'Buhara', forceBackSuffix: true },
  herat: { latin: 'Herāt', arabic: 'هرات', gloss: 'Herat', forceBackSuffix: true },
  nevai: { latin: 'Nevāyī', arabic: 'نوایی', gloss: 'Nevâî', forceBackSuffix: true },
  nevâî: { latin: 'Nevāyī', arabic: 'نوایی', gloss: 'Nevâî', forceBackSuffix: true },
  babür: { latin: 'Bābür', arabic: 'بابر', gloss: 'Bâbür', forceBackSuffix: true },
  bâbür: { latin: 'Bābür', arabic: 'بابر', gloss: 'Bâbür', forceBackSuffix: true },
  istanbul: { latin: 'İstanbul', arabic: 'استانبول', gloss: 'İstanbul', forceBackSuffix: true },
  ankara: { latin: 'Ankara', arabic: 'آنقارا', gloss: 'Ankara', forceBackSuffix: true },
  tebriz: { latin: 'Tebrīz', arabic: 'تبریز', gloss: 'Tebriz', forceBackSuffix: true },
  kaşgar: { latin: 'Ḳaşġar', arabic: 'کاشغر', gloss: 'Kaşgar', forceBackSuffix: true },
  türkiye: { latin: 'Türkiye', arabic: 'تورکیە', gloss: 'Türkiye', forceFrontSuffix: true },
  türkistan: { latin: 'Türkistān', arabic: 'تورکستان', gloss: 'Türkistan', forceBackSuffix: true },
  özbekistan: { latin: 'Özbekistān', arabic: 'اوزبکستان', gloss: 'Özbekistan', forceBackSuffix: true },
  kazakistan: { latin: 'Ḳazaḳistān', arabic: 'قزاقستان', gloss: 'Kazakistan', forceBackSuffix: true },
  azerbaycan: { latin: 'Āzerbāycān', arabic: 'آذربایجان', gloss: 'Azerbaycan', forceBackSuffix: true },
};

/**
 * Unambiguous common Turkish given names & place names (deliberately excluding
 * common nouns such as "deniz", "gül", "kaya", "aslan" so sentences like
 * "Deniz çok güzel" still translate the common noun cleanly).
 */
const UNAMBIGUOUS_PROPER_NAMES = new Set<string>([
  'arda', 'azra', 'ali', 'ahmet', 'mehmet', 'mustafa', 'emre', 'can', 'cem', 'ege', 'bora',
  'tuna', 'seda', 'selin', 'zeynep', 'elif', 'murat', 'burak', 'kaan', 'kerem', 'yusuf',
  'ömer', 'ayşe', 'fatma', 'esra', 'ece', 'mert', 'enes', 'efe', 'berk', 'sinan',
  'serkan', 'okan', 'hakan', 'tarık', 'kemal', 'orhan', 'ilker', 'onur', 'volkan',
  'ankara', 'istanbul', 'izmir', 'bursa', 'antalya', 'konya', 'adana', 'trabzon',
  'samsun', 'kayseri', 'türkiye', 'türkistan', 'özbekistan', 'kazakistan', 'azerbaycan',
  'semerkant', 'semerkand', 'buhara', 'herat', 'tebriz', 'kaşgar', 'nevai', 'nevâî',
  'babür', 'bâbür',
]);

function makeProperNounRoot(origStem: string): ResolvedRoot {
  const lower = toTrLower(origStem);
  const norm = normalizeTurkishKey(origStem);
  const hist = HISTORICAL_PROPER_NOUNS[lower] ?? HISTORICAL_PROPER_NOUNS[norm];
  if (hist) {
    return {
      latin: hist.latin,
      arabic: hist.arabic,
      gloss: hist.gloss,
      matchType: 'lexicon',
      sourceIds: ['rahimi_2016'],
      forceBackSuffix: hist.forceBackSuffix,
      forceFrontSuffix: hist.forceFrontSuffix,
    };
  }
  return {
    latin: origStem,
    arabic: latinToChagataiArabic(origStem),
    gloss: 'özel isim',
    matchType: 'phonetic',
    sourceIds: [],
  };
}

function parseApostropheSuffixChain(rawSuffix: string): ParsedSuffix[] {
  let rem = toTrLower(rawSuffix);
  const out: ParsedSuffix[] = [];

  // Optional trailing copula (-dır/-dir/-dur/-dür/-tır/-tir/-tur/-tür)
  const cop = rem.match(/^(.*?)([dt][ıiuü]r)$/);
  if (cop && (cop[1].length > 0 || rem.length === cop[2].length)) {
    out.unshift({ trText: cop[2], role: 'copula', kind: 'copula', meta: cop[2] });
    rem = cop[1];
  }

  // Case suffix
  const casePatterns: Array<{ re: RegExp; meta: string }> = [
    { re: /^(.*?)([dt][ae]n)$/, meta: 'abl' },
    { re: /^(.*?)([dt][ae])$/, meta: 'loc' },
    { re: /^(.*?)(n?[ıiuü]n)$/, meta: 'gen' },
    { re: /^(.*?)([ny]?[ıiuü])$/, meta: 'acc' },
    { re: /^(.*?)([ny]?[ae])$/, meta: 'dat' },
  ];

  for (const cp of casePatterns) {
    const m = rem.match(cp.re);
    if (m) {
      out.unshift({ trText: m[2], role: 'person', kind: 'noun_case', meta: cp.meta });
      rem = m[1];
      break;
    }
  }

  // Optional plural before case (e.g. "Arda'lar", "Arda'lara")
  const pl = rem.match(/^(.*?)(l[ae]r)$/);
  if (pl) {
    out.unshift({ trText: pl[2], role: 'person', kind: 'noun_plural', meta: 'pl' });
    rem = pl[1];
  }

  return out;
}

function translateApostropheProperNoun(
  origWord: string,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } | null {
  const apoMatch = origWord.match(/^([^'’]+)(['’])([^'’]+)$/);
  if (!apoMatch) return null;

  const origStem = apoMatch[1];
  const apo = apoMatch[2];
  const origSuffix = apoMatch[3];

  const root = makeProperNounRoot(origStem);
  const suffixes = parseApostropheSuffixChain(origSuffix);

  if (suffixes.length === 0) {
    return makeWordResult({
      source: origWord,
      latin: `${root.latin}${origSuffix}`,
      arabic: `${root.arabic}${latinToChagataiArabic(origSuffix, { isSuffix: true })}`,
      turkishGloss: origWord,
      rawMorphemes: [
        {
          arabic: root.arabic,
          latin: root.latin,
          label: root.gloss,
          role: 'root',
        },
      ],
      matchType: 'proper',
      sourceIds: root.sourceIds,
      sourceSpans: [{ text: origWord, role: 'plain' }],
    });
  }

  return buildNominalResult(
    origWord,
    `${origStem}${apo}`,
    root,
    suffixes,
    'proper',
  );
}

/**
 * Checks whether stripping a bare 1-letter vowel suffix from a capitalized word
 * would be a risky over-strip (e.g. "Arda" -> "ard" -> "art" = "son").
 */
function isRiskyCapitalizedVowelStrip(
  isCapitalized: boolean,
  beforeSuffix: string,
  suffixText: string,
  resolvedStem: ResolvedRoot | null,
): boolean {
  if (!isCapitalized || !resolvedStem) return false;
  if (suffixText.length !== 1 || !VOWELS_TR.has(suffixText)) return false;
  if (beforeSuffix.length <= 3) return true;
  // Also reject when resolving required consonant softening reversal (d->t, b->p, c->ç, ğ->k/g)
  const directCore = CORE_WORDS[beforeSuffix];
  if (!directCore && /[bcdğ]$/.test(beforeSuffix)) return true;
  return false;
}

/**
 * Strips Turkish nominal suffixes from right to left (copula -> case -> possessive -> plural)
 * and resolves the root via CORE_WORDS + the 10,489-entry scholarly lexicon.
 */
function tryAnalyzeNoun(
  origWord: string,
  lexicon: CompactLexicon | null | undefined,
  isCapitalized = false,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } | null {
  const lower = toTrLower(origWord);
  if (lower.length < 3) return null;

  let rem = lower;
  const stripped: ParsedSuffix[] = [];

  // 1) Copula (-dIr / -tIr)
  const copMatch = rem.match(/^(.{2,})([dt][ıiuü]r)$/);
  if (copMatch) {
    rem = copMatch[1];
    stripped.unshift({ trText: copMatch[2], role: 'copula', kind: 'copula', meta: copMatch[2] });
  }

  // 2) Case suffixes
  let hasCase = false;
  let caseUsedBufferN = false;
  const caseRules: Array<{ re: RegExp; meta: string; bufferN?: boolean }> = [
    { re: /^(.{2,})([dt][ae]n)$/, meta: 'abl' },
    { re: /^(.{2,})([dt][ae])$/, meta: 'loc' },
    { re: /^(.{2,})(n[ıiuü]n)$/, meta: 'gen', bufferN: true },
    { re: /^(.{2,})([ıiuü]n)$/, meta: 'gen_or_poss' },
    { re: /^(.{2,})(n[ıiuü])$/, meta: 'acc', bufferN: true },
    { re: /^(.{2,})(y[ıiuü])$/, meta: 'acc' },
    { re: /^(.{2,})(n[ae])$/, meta: 'dat', bufferN: true },
    { re: /^(.{2,})(y[ae])$/, meta: 'dat' },
    { re: /^(.{2,})([ae])$/, meta: 'dat' },
    { re: /^(.{2,})([ıiuü])$/, meta: 'acc_or_3s' },
  ];

  // Try matching directly after copula first (e.g. "nasıldır" -> root "nasıl" + copula "-dır"!)
  const directAfterCopula = resolveNounStem(rem, lexicon);
  if (directAfterCopula && stripped.length > 0) {
    return buildNominalResult(origWord, rem, directAfterCopula, stripped);
  }

  // Try peeling possessive directly (e.g. "hâliniz" -> root "hâl" + poss "-iniz")
  const tryPeelPossessive = (
    current: string,
    tailSuffixes: ParsedSuffix[],
  ): { stem: string; root: ResolvedRoot; suffixes: ParsedSuffix[] } | null => {
    const possRules: Array<{ re: RegExp; meta: string; label: string }> = [
      { re: /^(.{2,})([ıiuü]n[ıiuü]z)$/, meta: '2p', label: 'sizin' },
      { re: /^(.{2,})(n[ıiuü]z)$/, meta: '2p', label: 'sizin' },
      { re: /^(.{2,})([ıiuü]m[ıiuü]z)$/, meta: '1p', label: 'bizim' },
      { re: /^(.{2,})(m[ıiuü]z)$/, meta: '1p', label: 'bizim' },
      { re: /^(.{2,})(l[ae]r[ıi])$/, meta: '3p', label: 'onların' },
      { re: /^(.{2,})([ıiuü]m)$/, meta: '1s', label: 'benim' },
      { re: /^(.{2,})(m)$/, meta: '1s', label: 'benim' },
      { re: /^(.{2,})([ıiuü]n)$/, meta: '2s', label: 'senin' },
      { re: /^(.{2,})(n)$/, meta: '2s', label: 'senin' },
      { re: /^(.{2,})(s[ıiuü])$/, meta: '3s', label: 'onun' },
      { re: /^(.{2,})([ıiuü])$/, meta: '3s', label: 'onun' },
    ];

    for (const pr of possRules) {
      const pm = current.match(pr.re);
      if (!pm) continue;
      const candStem = pm[1];
      const possSuffix: ParsedSuffix = {
        trText: pm[2],
        role: 'person',
        kind: 'noun_poss',
        meta: pr.meta,
      };

      const r = resolveNounStem(candStem, lexicon);
      if (r && !isRiskyCapitalizedVowelStrip(isCapitalized, candStem, pm[2], r)) {
        return { stem: candStem, root: r, suffixes: [possSuffix, ...tailSuffixes] };
      }

      // Check plural before possessive: e.g. "dostlarım"
      const plMatch = candStem.match(/^(.{2,})(l[ae]r)$/);
      if (plMatch) {
        const plRoot = resolveNounStem(plMatch[1], lexicon);
        if (plRoot) {
          return {
            stem: plMatch[1],
            root: plRoot,
            suffixes: [
              { trText: plMatch[2], role: 'person', kind: 'noun_plural', meta: 'pl' },
              possSuffix,
              ...tailSuffixes,
            ],
          };
        }
      }
    }
    return null;
  };

  // First check possessive without case (so "hâliniz" parses as hâl + -iniz, not case)
  const possOnly = tryPeelPossessive(rem, stripped);
  if (possOnly) {
    return buildNominalResult(origWord, possOnly.stem, possOnly.root, possOnly.suffixes);
  }

  // Check plural only (e.g. "dostlar")
  const plOnly = rem.match(/^(.{2,})(l[ae]r)$/);
  if (plOnly) {
    const plRoot = resolveNounStem(plOnly[1], lexicon);
    if (plRoot) {
      return buildNominalResult(origWord, plOnly[1], plRoot, [
        { trText: plOnly[2], role: 'person', kind: 'noun_plural', meta: 'pl' },
        ...stripped,
      ]);
    }
  }

  // Now try peeling a case suffix, then root / possessive / plural
  for (const cr of caseRules) {
    const cm = rem.match(cr.re);
    if (!cm) continue;
    const beforeCase = cm[1];
    const caseText = cm[2];
    const caseMeta = cr.meta === 'gen_or_poss' ? 'gen' : cr.meta === 'acc_or_3s' ? 'acc' : cr.meta;
    const caseSuf: ParsedSuffix = {
      trText: caseText,
      role: 'person',
      kind: 'noun_case',
      meta: caseMeta,
    };
    hasCase = true;
    caseUsedBufferN = Boolean(cr.bufferN);

    // Direct root + case (e.g. "şehirde", "dağa", "kitabı")
    const rDirect = resolveNounStem(beforeCase, lexicon);
    if (rDirect && !isRiskyCapitalizedVowelStrip(isCapitalized, beforeCase, caseText, rDirect)) {
      return buildNominalResult(origWord, beforeCase, rDirect, [caseSuf, ...stripped]);
    }

    // Root + plural + case (e.g. "dağlarda")
    const plBefore = beforeCase.match(/^(.{2,})(l[ae]r)$/);
    if (plBefore) {
      const rPl = resolveNounStem(plBefore[1], lexicon);
      if (rPl) {
        return buildNominalResult(origWord, plBefore[1], rPl, [
          { trText: plBefore[2], role: 'person', kind: 'noun_plural', meta: 'pl' },
          caseSuf,
          ...stripped,
        ]);
      }
    }

    // Root + possessive + case (e.g. "dağına", "kitabını", "gönlümde", "sözünden")
    // Handle Turkish buffer 'n' after 3s possessive when case is -da/-dan (e.g. "yol-u-n-da", "söz-ü-n-den")
    const possInput =
      !caseUsedBufferN && beforeCase.endsWith('n') && beforeCase.length >= 4
        ? beforeCase.slice(0, -1)
        : beforeCase;
    const possRes = tryPeelPossessive(possInput, [caseSuf, ...stripped]);
    if (possRes) {
      // Preserve buffer 'n' in source length accounting by attaching it to the case trText
      if (possInput !== beforeCase) {
        possRes.suffixes = possRes.suffixes.map((s) =>
          s === caseSuf ? { ...s, trText: 'n' + s.trText } : s,
        );
      }
      return buildNominalResult(origWord, possRes.stem, possRes.root, possRes.suffixes);
    }
  }

  void hasCase;
  return null;
}

function buildNominalResult(
  origWord: string,
  matchedStem: string,
  root: ResolvedRoot,
  suffixes: ParsedSuffix[],
  matchTypeOverride?: MatchType,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  const back = isBack(root.latin, root.forceBackSuffix, root.forceFrontSuffix);
  const rawMorphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
    {
      arabic: root.arabic,
      latin: root.latin,
      label: root.gloss.split(',')[0].trim(),
      role: 'root',
    },
  ];

  let fullLatin = root.latin;
  let fullArabic = root.arabic;
  let prevWas3sPoss = false;

  for (const s of suffixes) {
    let lat = '';
    let ar = '';
    let label = '';
    const vEnd = endsWithVowel(fullLatin);
    const hardEnd = endsWithHardConsonant(fullLatin);
    const roundedEnd = isRounded(fullLatin);

    if (s.kind === 'noun_plural') {
      lat = back ? 'lar' : 'ler';
      ar = back ? 'لار' : 'لەر';
      label = 'çoğul';
      prevWas3sPoss = false;
    } else if (s.kind === 'noun_poss') {
      switch (s.meta) {
        case '1s':
          lat = vEnd ? 'm' : roundedEnd ? (back ? 'um' : 'üm') : back ? 'ım' : 'im';
          ar = vEnd ? 'م' : roundedEnd ? 'وم' : 'یم';
          label = 'benim';
          break;
        case '2s':
          lat = vEnd ? 'ñ' : roundedEnd ? (back ? 'uñ' : 'üñ') : back ? 'ıñ' : 'iñ';
          ar = vEnd ? 'نگ' : roundedEnd ? 'ونگ' : 'ینگ';
          label = 'senin';
          break;
        case '3s':
          lat = vEnd ? (back ? 'sı' : 'si') : back ? 'ı' : 'i';
          ar = vEnd ? 'سی' : 'ی';
          label = 'onun';
          prevWas3sPoss = true;
          break;
        case '1p':
          lat = vEnd ? (back ? 'mız' : 'miz') : back ? 'ımız' : 'imiz';
          ar = vEnd ? 'میز' : 'یمیز';
          label = 'bizim';
          break;
        case '2p':
          lat = vEnd ? (back ? 'ñız' : 'ñiz') : back ? 'ıñız' : 'iñiz';
          ar = vEnd ? 'نگیز' : 'ینگیز';
          label = 'sizin';
          break;
        case '3p':
          lat = back ? 'ları' : 'leri';
          ar = back ? 'لاری' : 'لەری';
          label = 'onların';
          prevWas3sPoss = true;
          break;
      }
    } else if (s.kind === 'noun_case') {
      // Golden Rule (guidelines.md §4.3): NO pronominal 'n' after 3s possessive!
      switch (s.meta) {
        case 'dat':
          if (back) {
            lat = hardEnd && !prevWas3sPoss ? 'ḳa' : 'ġa';
            ar = hardEnd && !prevWas3sPoss ? 'قا' : 'غا';
          } else {
            lat = hardEnd && !prevWas3sPoss ? 'ke' : 'ge';
            ar = hardEnd && !prevWas3sPoss ? 'کە' : 'گە';
          }
          label = '-a/-e';
          break;
        case 'loc':
          lat = hardEnd ? (back ? 'ta' : 'te') : back ? 'da' : 'de';
          ar = hardEnd ? (back ? 'تا' : 'تە') : back ? 'دا' : 'دە';
          label = '-da/-de';
          break;
        case 'abl':
          lat = hardEnd ? (back ? 'tın' : 'tin') : back ? 'dın' : 'din';
          ar = hardEnd ? 'تین' : 'دین';
          label = '-dan/-den';
          break;
        case 'acc':
          if (prevWas3sPoss) {
            lat = 'n';
            ar = 'ن';
          } else {
            lat = back ? 'nı' : 'ni';
            ar = 'نی';
          }
          label = 'belirtme';
          break;
        case 'gen':
          lat = back ? 'nıñ' : 'niñ';
          ar = 'نینگ';
          label = 'ilgi';
          break;
      }
      prevWas3sPoss = false;
    } else if (s.kind === 'copula') {
      // -dur / -dür / -tur / -tür (note: ceviri.png uses neçük + -dür -> دور!)
      const useT = hardEnd && !fullLatin.endsWith('k');
      lat = useT ? (back ? 'tur' : 'tür') : back ? 'dur' : 'dür';
      ar = useT ? 'تور' : 'دور';
      label = `-${s.trText}`;
    }

    if (lat) {
      rawMorphemes.push({
        arabic: ar,
        latin: `-${lat}`,
        label,
        role: s.role,
      });
      fullLatin += lat;
      fullArabic += ar;
    }
  }

  // Construct source highlight spans aligned to original Turkish word
  const sourceSpans: SourceSpan[] = [];
  let offset = matchedStem.length;
  sourceSpans.push({ text: origWord.slice(0, offset), role: 'plain' });
  for (const s of suffixes) {
    const nextOffset = Math.min(origWord.length, offset + s.trText.length);
    if (nextOffset > offset) {
      sourceSpans.push({ text: origWord.slice(offset, nextOffset), role: s.role });
      offset = nextOffset;
    }
  }
  if (offset < origWord.length) {
    sourceSpans.push({ text: origWord.slice(offset), role: 'plain' });
  }

  return makeWordResult({
    source: origWord,
    latin: fullLatin,
    arabic: fullArabic,
    turkishGloss: matchTypeOverride === 'proper' ? origWord : toTrLower(origWord),
    rawMorphemes,
    matchType: matchTypeOverride ?? 'morphological',
    sourceIds: root.sourceIds,
    sourceSpans,
  });
}

/**
 * Translates a single Turkish word (without surrounding punctuation).
 */
export function translateSingleWord(
  origWord: string,
  lexicon: CompactLexicon | null | undefined,
  wordIndex: number,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  // 0) Apostrophe-inflected proper nouns ("Arda'ya", "Arda'nın", "Semerkant'tan", "İstanbul'da")
  if (origWord.includes("'") || origWord.includes('’')) {
    const apoRes = translateApostropheProperNoun(origWord);
    if (apoRes) return apoRes;
  }

  const isCapitalized = /^[A-ZÇĞİÖŞÜ]/.test(origWord);
  const lower = toTrLower(origWord);
  const normalized = normalizeTurkishKey(origWord);

  // 0b) Unambiguous capitalized Turkish given names & place names (even sentence-initial!)
  if (isCapitalized && (UNAMBIGUOUS_PROPER_NAMES.has(lower) || UNAMBIGUOUS_PROPER_NAMES.has(normalized))) {
    const properRoot = makeProperNounRoot(origWord);
    return makeWordResult({
      source: origWord,
      latin: properRoot.latin,
      arabic: properRoot.arabic,
      turkishGloss: properRoot.gloss === 'özel isim' ? origWord : properRoot.gloss,
      rawMorphemes: [
        {
          arabic: properRoot.arabic,
          latin: properRoot.latin,
          label: properRoot.gloss,
          role: 'root',
        },
      ],
      matchType: 'proper',
      sourceIds: properRoot.sourceIds,
      sourceSpans: [{ text: origWord, role: 'plain' }],
    });
  }

  // 1) Direct inflected/irregular forms ("senin", "bana", "nasılsınız", "teşekkürler", etc.)
  const direct = DIRECT_INFLECTED_FORMS[lower] ?? DIRECT_INFLECTED_FORMS[normalized];
  if (direct) {
    return makeWordResult({
      source: origWord,
      latin: direct.latin,
      arabic: direct.arabic,
      turkishGloss: direct.gloss,
      rawMorphemes: direct.morphemes,
      matchType: 'lexicon',
      sourceIds: ['rahimi_2016', 'ucar_2011'],
      sourceSpans: direct.sourceParts ?? [{ text: origWord, role: 'plain' }],
    });
  }

  // 2) Exact uninflected core word ("gönül", "iyi", "büyük", "var", "nasıl", "deniz", etc.)
  const core = CORE_WORDS[lower] ?? CORE_WORDS[normalized];
  if (core) {
    return makeWordResult({
      source: origWord,
      latin: core.latin,
      arabic: core.arabic,
      turkishGloss: core.gloss,
      rawMorphemes: [
        {
          arabic: core.arabic,
          latin: core.latin,
          label: core.gloss.split(',')[0].trim(),
          role: 'root',
        },
      ],
      matchType: 'lexicon',
      sourceIds: ['rahimi_2016'],
      sourceSpans: [{ text: origWord, role: 'plain' }],
    });
  }

  // 3) Morphological verb analysis (checked before raw noun lookup so "okudum", "geldi", "gidiyorum" parse cleanly)
  const verbAttempt = tryAnalyzeVerb(origWord, lexicon);
  if (verbAttempt) return verbAttempt;

  // 4) Exact scholarly lexicon lookup (10,489 entries)
  const exactLex = lookupLexicon(lexicon, lower);
  if (exactLex && exactLex.pos !== 'f') {
    const primaryLatin = exactLex.latin.split(/[\/,]/)[0].trim();
    const primaryArabic = exactLex.arabic
      ? exactLex.arabic.split(/[،,\/]/)[0].trim()
      : latinToChagataiArabic(primaryLatin);
    return makeWordResult({
      source: origWord,
      latin: primaryLatin,
      arabic: primaryArabic || latinToChagataiArabic(primaryLatin),
      turkishGloss: exactLex.gloss || lower,
      rawMorphemes: [
        {
          arabic: primaryArabic || latinToChagataiArabic(primaryLatin),
          latin: primaryLatin,
          label: (exactLex.gloss || lower).split(',')[0].trim(),
          role: 'root',
        },
      ],
      matchType: 'lexicon',
      sourceIds: exactLex.sourceIds,
      sourceSpans: [{ text: origWord, role: 'plain' }],
    });
  }

  // 4b) Mid-sentence capitalized words not in exact common dictionary -> Proper Noun!
  if (isCapitalized && wordIndex > 0) {
    const properRoot = makeProperNounRoot(origWord);
    return makeWordResult({
      source: origWord,
      latin: properRoot.latin,
      arabic: properRoot.arabic,
      turkishGloss: properRoot.gloss === 'özel isim' ? origWord : properRoot.gloss,
      rawMorphemes: [
        {
          arabic: properRoot.arabic,
          latin: properRoot.latin,
          label: properRoot.gloss,
          role: 'root',
        },
      ],
      matchType: 'proper',
      sourceIds: properRoot.sourceIds,
      sourceSpans: [{ text: origWord, role: 'plain' }],
    });
  }

  // 5) Morphological nominal analysis ("hâliniz", "nasıldır", "dağına", "kitabını", "şehirde", "dostlar")
  const nounAttempt = tryAnalyzeNoun(origWord, lexicon, isCapitalized);
  if (nounAttempt) return nounAttempt;

  // 6) Capitalized unknown word (even sentence-initial like "Tolgay" / "Sarp" / "Dora") -> Proper Noun
  if (isCapitalized) {
    const properRoot = makeProperNounRoot(origWord);
    return makeWordResult({
      source: origWord,
      latin: properRoot.latin,
      arabic: properRoot.arabic,
      turkishGloss: origWord,
      rawMorphemes: [
        {
          arabic: properRoot.arabic,
          latin: properRoot.latin,
          label: 'özel isim',
          role: 'root',
        },
      ],
      matchType: 'proper',
      sourceIds: [],
      sourceSpans: [{ text: origWord, role: 'plain' }],
    });
  }

  // 7) Phonetic Oğuz -> Karluk fallback for lowercase unknown words
  const fallback = phoneticFallbackStem(origWord, false);
  return makeWordResult({
    source: origWord,
    latin: fallback.latin,
    arabic: fallback.arabic,
    turkishGloss: lower,
    rawMorphemes: [
      {
        arabic: fallback.arabic,
        latin: fallback.latin,
        label: lower,
        role: 'root',
      },
    ],
    matchType: 'phonetic',
    sourceIds: [],
    sourceSpans: [{ text: origWord, role: 'plain' }],
  });
}
