import type {
  CompactLexicon,
  MatchType,
  MorphemeRole,
  SourceSpan,
  TranslatedMorpheme,
  TranslatedWord,
} from '../../../types';
import {
  buildMorphemeRubySyllables,
  endsWithConnectingArabic,
  formatMorphemeArabicDisplay,
  isBackHarmonic,
} from '../../arabicScript';
import { lookupLexicon, normalizeTurkishKey, toTrLower } from '../../lexicon';

const ZWNJ = '\u200C';

interface OttomanLexeme {
  latin: string;
  arabic: string;
  gloss: string;
  pos: 'n' | 'v' | 'a' | 'd' | 'p' | 'e' | 'b';
  /** Arabic ends in silent vowel he (ه), requiring ZWNJ before attached suffixes */
  silentHe?: boolean;
}

/**
 * Curated high-frequency Ottoman Turkish (Kāmûs-ı Türkî 1901 / Redhouse 1890 standard)
 * core words & homograph-disambiguated spellings (guidelines-tr-ota.md §3.2 & §4).
 */
export const OTTOMAN_CORE_WORDS: Record<string, OttomanLexeme> = {
  // Homograph traps & essential Ottoman spellings
  dağ: { latin: 'dağ', arabic: 'طاغ', gloss: 'dağ', pos: 'n' },
  su: { latin: 'su', arabic: 'صو', gloss: 'su', pos: 'n' },
  hoş: { latin: 'hoş', arabic: 'خوش', gloss: 'hoş, güzel', pos: 'a' },
  gönül: { latin: 'göñül', arabic: 'كوكل', gloss: 'gönül', pos: 'n' },
  deniz: { latin: 'deñiz', arabic: 'دكز', gloss: 'deniz', pos: 'n' },
  hekim: { latin: 'hekîm', arabic: 'حكیم', gloss: 'hekim, doktor', pos: 'n' },
  doktor: { latin: 'hekîm', arabic: 'حكیم', gloss: 'hekim, doktor', pos: 'n' },
  türkçe: { latin: 'Türkçe', arabic: 'توركجه', gloss: 'Türkçe', pos: 'n', silentHe: true },
  türk: { latin: 'Türk', arabic: 'تورك', gloss: 'Türk', pos: 'n' },
  osmanlıca: { latin: 'Osmânlıca', arabic: 'عثمانلیجه', gloss: 'Osmanlıca', pos: 'n', silentHe: true },
  osmanlı: { latin: 'Osmânlı', arabic: 'عثمانلی', gloss: 'Osmanlı', pos: 'n' },
  çağatayca: { latin: 'Çağatayca', arabic: 'چغتایجه', gloss: 'Çağatayca', pos: 'n', silentHe: true },

  // Everyday adjectives, adverbs, pronouns & function words
  nasıl: { latin: 'nasıl', arabic: 'نصل', gloss: 'nasıl', pos: 'd' },
  hal: { latin: 'hâl', arabic: 'حال', gloss: 'hâl, durum', pos: 'n' },
  hâl: { latin: 'hâl', arabic: 'حال', gloss: 'hâl, durum', pos: 'n' },
  güzel: { latin: 'güzel', arabic: 'كوزل', gloss: 'güzel', pos: 'a' },
  iyi: { latin: 'iyi', arabic: 'ایی', gloss: 'iyi', pos: 'a' },
  büyük: { latin: 'büyük', arabic: 'بیوك', gloss: 'büyük', pos: 'a' },
  küçük: { latin: 'küçük', arabic: 'كوچوك', gloss: 'küçük', pos: 'a' },
  yeni: { latin: 'yeñi', arabic: 'یكی', gloss: 'yeni', pos: 'a' },
  eski: { latin: 'eski', arabic: 'اسكی', gloss: 'eski', pos: 'a' },
  çok: { latin: 'çok', arabic: 'چوق', gloss: 'çok', pos: 'd' },
  az: { latin: 'az', arabic: 'آز', gloss: 'az', pos: 'd' },
  bir: { latin: 'bir', arabic: 'بر', gloss: 'bir', pos: 'a' },
  iki: { latin: 'iki', arabic: 'ایكی', gloss: 'iki', pos: 'a' },
  üç: { latin: 'üç', arabic: 'اوچ', gloss: 'üç', pos: 'a' },
  dört: { latin: 'dört', arabic: 'درت', gloss: 'dört', pos: 'a' },
  beş: { latin: 'beş', arabic: 'بش', gloss: 'beş', pos: 'a' },
  on: { latin: 'on', arabic: 'اون', gloss: 'on', pos: 'a' },
  bin: { latin: 'biñ', arabic: 'بیك', gloss: 'bin', pos: 'a' },
  en: { latin: 'eñ', arabic: 'اك', gloss: 'en', pos: 'd' },
  sonra: { latin: 'soñra', arabic: 'صوكره', gloss: 'sonra', pos: 'd', silentHe: true },
  yalnız: { latin: 'yalñız', arabic: 'یالكز', gloss: 'yalnız', pos: 'd' },
  yanlış: { latin: 'yañlış', arabic: 'یاكلش', gloss: 'yanlış', pos: 'a' },
  doğru: { latin: 'doğru', arabic: 'طوغری', gloss: 'doğru', pos: 'a' },
  sarı: { latin: 'sarı', arabic: 'صاری', gloss: 'sarı', pos: 'a' },
  sağ: { latin: 'sağ', arabic: 'صاغ', gloss: 'sağ', pos: 'a' },
  sol: { latin: 'sol', arabic: 'صول', gloss: 'sol', pos: 'a' },
  kısa: { latin: 'kısa', arabic: 'قیصه', gloss: 'kısa', pos: 'a', silentHe: true },
  uzun: { latin: 'uzun', arabic: 'اوزون', gloss: 'uzun', pos: 'a' },
  beyaz: { latin: 'beyâz', arabic: 'بیاض', gloss: 'beyaz', pos: 'a' },
  kara: { latin: 'kara', arabic: 'قره', gloss: 'kara', pos: 'a', silentHe: true },
  var: { latin: 'var', arabic: 'وار', gloss: 'var', pos: 'a' },
  yok: { latin: 'yok', arabic: 'یوق', gloss: 'yok', pos: 'a' },
  değil: { latin: 'değil', arabic: 'دكل', gloss: 'değil', pos: 'd' },
  her: { latin: 'her', arabic: 'هر', gloss: 'her', pos: 'a' },
  hiç: { latin: 'hîç', arabic: 'هیچ', gloss: 'hiç', pos: 'd' },
  ben: { latin: 'ben', arabic: 'بن', gloss: 'ben', pos: 'p' },
  sen: { latin: 'sen', arabic: 'سن', gloss: 'sen', pos: 'p' },
  o: { latin: 'o', arabic: 'او', gloss: 'o', pos: 'p' },
  biz: { latin: 'biz', arabic: 'بز', gloss: 'biz', pos: 'p' },
  siz: { latin: 'siz', arabic: 'سز', gloss: 'siz', pos: 'p' },
  onlar: { latin: 'onlar', arabic: 'اونلر', gloss: 'onlar', pos: 'p' },
  bu: { latin: 'bu', arabic: 'بو', gloss: 'bu', pos: 'p' },
  şu: { latin: 'şu', arabic: 'شو', gloss: 'şu', pos: 'p' },
  ne: { latin: 'ne', arabic: 'نه', gloss: 'ne', pos: 'p', silentHe: true },
  kim: { latin: 'kim', arabic: 'كیم', gloss: 'kim', pos: 'p' },
  kendi: { latin: 'kendi', arabic: 'كندی', gloss: 'kendi', pos: 'p' },
  ve: { latin: 've', arabic: 'و', gloss: 've', pos: 'b' },
  ile: { latin: 'ile', arabic: 'ایله', gloss: 'ile', pos: 'e', silentHe: true },
  için: { latin: 'için', arabic: 'ایچون', gloss: 'için', pos: 'e' },
  gibi: { latin: 'gibi', arabic: 'كبی', gloss: 'gibi', pos: 'e' },
  ama: { latin: 'ammâ', arabic: 'اما', gloss: 'ama, fakat', pos: 'b' },
  fakat: { latin: 'fakat', arabic: 'فقط', gloss: 'fakat', pos: 'b' },
  çünkü: { latin: 'çünki', arabic: 'چونكه', gloss: 'çünkü', pos: 'b', silentHe: true },
  eğer: { latin: 'eğer', arabic: 'اكر', gloss: 'eğer', pos: 'b' },
  da: { latin: 'da', arabic: 'ده', gloss: 'da', pos: 'b', silentHe: true },
  de: { latin: 'de', arabic: 'ده', gloss: 'de', pos: 'b', silentHe: true },
  mı: { latin: 'mı', arabic: 'می', gloss: 'mı (soru)', pos: 'e' },
  mi: { latin: 'mi', arabic: 'می', gloss: 'mi (soru)', pos: 'e' },
  mu: { latin: 'mu', arabic: 'می', gloss: 'mu (soru)', pos: 'e' },
  mü: { latin: 'mü', arabic: 'می', gloss: 'mü (soru)', pos: 'e' },

  // Core Ottoman nouns (Kāmûs-ı Türkî standard)
  kitap: { latin: 'kitâb', arabic: 'كتاب', gloss: 'kitap', pos: 'n' },
  mektup: { latin: 'mektûb', arabic: 'مكتوب', gloss: 'mektup', pos: 'n' },
  kalem: { latin: 'kalem', arabic: 'قلم', gloss: 'kalem', pos: 'n' },
  söz: { latin: 'söz', arabic: 'سوز', gloss: 'söz', pos: 'n' },
  göz: { latin: 'göz', arabic: 'كوز', gloss: 'göz', pos: 'n' },
  gün: { latin: 'gün', arabic: 'كون', gloss: 'gün', pos: 'n' },
  bugün: { latin: 'bugün', arabic: 'بوكون', gloss: 'bugün', pos: 'd' },
  gece: { latin: 'gece', arabic: 'كیجه', gloss: 'gece', pos: 'n', silentHe: true },
  ev: { latin: 'ev', arabic: 'او', gloss: 'ev', pos: 'n' },
  el: { latin: 'el', arabic: 'ال', gloss: 'el', pos: 'n' },
  dil: { latin: 'dil', arabic: 'دل', gloss: 'dil', pos: 'n' },
  baş: { latin: 'baş', arabic: 'باش', gloss: 'baş', pos: 'n' },
  taç: { latin: 'tâc', arabic: 'تاج', gloss: 'taç', pos: 'n' },
  hatun: { latin: 'hâtûn', arabic: 'خاتون', gloss: 'hatun, hanım', pos: 'n' },
  hanım: { latin: 'hanım', arabic: 'خانم', gloss: 'hanım', pos: 'n' },
  efendi: { latin: 'efendi', arabic: 'افندی', gloss: 'efendi', pos: 'n' },
  taş: { latin: 'taş', arabic: 'طاش', gloss: 'taş', pos: 'n' },
  toprak: { latin: 'toprak', arabic: 'طوپراق', gloss: 'toprak', pos: 'n' },
  tuz: { latin: 'tuz', arabic: 'طوز', gloss: 'tuz', pos: 'n' },
  ağaç: { latin: 'ağac', arabic: 'آغاج', gloss: 'ağaç', pos: 'n' },
  yağmur: { latin: 'yağmur', arabic: 'یاغمور', gloss: 'yağmur', pos: 'n' },
  güneş: { latin: 'güneş', arabic: 'كونش', gloss: 'güneş', pos: 'n' },
  çiçek: { latin: 'çiçek', arabic: 'چیچك', gloss: 'çiçek', pos: 'n' },
  kuş: { latin: 'kuş', arabic: 'قوش', gloss: 'kuş', pos: 'n' },
  kapı: { latin: 'kapu', arabic: 'قاپو', gloss: 'kapı', pos: 'n' },
  yol: { latin: 'yol', arabic: 'یول', gloss: 'yol', pos: 'n' },
  yürek: { latin: 'yürek', arabic: 'یورك', gloss: 'yürek', pos: 'n' },
  kalp: { latin: 'kalb', arabic: 'قلب', gloss: 'kalp', pos: 'n' },
  can: { latin: 'cân', arabic: 'جان', gloss: 'can', pos: 'n' },
  dost: { latin: 'dost', arabic: 'دوست', gloss: 'dost', pos: 'n' },
  arkadaş: { latin: 'arkadaş', arabic: 'آرقاداش', gloss: 'arkadaş', pos: 'n' },
  kardeş: { latin: 'kardaş', arabic: 'قارداش', gloss: 'kardeş', pos: 'n' },
  anne: { latin: 'anne', arabic: 'آننه', gloss: 'anne', pos: 'n', silentHe: true },
  ana: { latin: 'ana', arabic: 'آنا', gloss: 'ana', pos: 'n' },
  ata: { latin: 'ata', arabic: 'آتا', gloss: 'ata', pos: 'n' },
  baba: { latin: 'baba', arabic: 'بابا', gloss: 'baba', pos: 'n' },
  şehir: { latin: 'şehr', arabic: 'شهر', gloss: 'şehir', pos: 'n' },
  vatan: { latin: 'vatan', arabic: 'وطن', gloss: 'vatan', pos: 'n' },
  devlet: { latin: 'devlet', arabic: 'دولت', gloss: 'devlet', pos: 'n' },
  millet: { latin: 'millet', arabic: 'ملت', gloss: 'millet', pos: 'n' },
  halk: { latin: 'halk', arabic: 'خلق', gloss: 'halk', pos: 'n' },
  adalet: { latin: 'ʿadâlet', arabic: 'عدالت', gloss: 'adalet', pos: 'n' },
  sevgi: { latin: 'mahabbet', arabic: 'محبت', gloss: 'sevgi, muhabbet', pos: 'n' },
  muhabbet: { latin: 'mahabbet', arabic: 'محبت', gloss: 'muhabbet, sevgi', pos: 'n' },
  aşk: { latin: 'ʿaşk', arabic: 'عشق', gloss: 'aşk', pos: 'n' },
  temel: { latin: 'temel', arabic: 'تمل', gloss: 'temel', pos: 'n' },
  öğretmen: { latin: 'muʿallim', arabic: 'معلم', gloss: 'öğretmen, muallim', pos: 'n' },
  muallim: { latin: 'muʿallim', arabic: 'معلم', gloss: 'muallim, öğretmen', pos: 'n' },
  okul: { latin: 'mekteb', arabic: 'مكتب', gloss: 'okul, mektep', pos: 'n' },
  mektep: { latin: 'mekteb', arabic: 'مكتب', gloss: 'mektep, okul', pos: 'n' },
  öğrenci: { latin: 'talebe', arabic: 'طلبه', gloss: 'öğrenci, talebe', pos: 'n', silentHe: true },
  tarih: { latin: 'târîh', arabic: 'تاریخ', gloss: 'tarih', pos: 'n' },
  hayat: { latin: 'hayât', arabic: 'حیات', gloss: 'hayat', pos: 'n' },
  zaman: { latin: 'zamân', arabic: 'زمان', gloss: 'zaman', pos: 'n' },
  dünya: { latin: 'dünyâ', arabic: 'دنیا', gloss: 'dünya', pos: 'n' },
  insan: { latin: 'insân', arabic: 'انسان', gloss: 'insan', pos: 'n' },
  savaş: { latin: 'savaş', arabic: 'صاواش', gloss: 'savaş', pos: 'n' },
  barış: { latin: 'sulh', arabic: 'صلح', gloss: 'barış, sulh', pos: 'n' },
  hürriyet: { latin: 'hürriyyet', arabic: 'حریت', gloss: 'hürriyet', pos: 'n' },
  özgürlük: { latin: 'hürriyyet', arabic: 'حریت', gloss: 'özgürlük, hürriyet', pos: 'n' },
  hak: { latin: 'hakk', arabic: 'حق', gloss: 'hak', pos: 'n' },
  ilim: { latin: 'ʿilm', arabic: 'علم', gloss: 'ilim, bilim', pos: 'n' },
  bilim: { latin: 'ʿilm', arabic: 'علم', gloss: 'bilim, ilim', pos: 'n' },
  şiir: { latin: 'şiʿr', arabic: 'شعر', gloss: 'şiir', pos: 'n' },
  sanat: { latin: 'sanʿat', arabic: 'صنعت', gloss: 'sanat', pos: 'n' },
  sabah: { latin: 'sabâh', arabic: 'صباح', gloss: 'sabah', pos: 'n' },
  haber: { latin: 'haber', arabic: 'خبر', gloss: 'haber', pos: 'n' },
  selam: { latin: 'selâm', arabic: 'سلام', gloss: 'selâm', pos: 'n' },
  merhaba: { latin: 'merhabâ', arabic: 'مرحبا', gloss: 'merhaba', pos: 'n' },
  teşekkür: { latin: 'teşekkür', arabic: 'تشكر', gloss: 'teşekkür', pos: 'n' },
  asker: { latin: 'ʿasker', arabic: 'عسكر', gloss: 'asker', pos: 'n' },
  kanun: { latin: 'kânûn', arabic: 'قانون', gloss: 'kanun', pos: 'n' },
  sabır: { latin: 'sabr', arabic: 'صبر', gloss: 'sabır', pos: 'n' },
  fikir: { latin: 'fikr', arabic: 'فكر', gloss: 'fikir', pos: 'n' },
  iş: { latin: 'iş', arabic: 'ایش', gloss: 'iş', pos: 'n' },
  para: { latin: 'para', arabic: 'پاره', gloss: 'para', pos: 'n', silentHe: true },
  pencere: { latin: 'pencere', arabic: 'پنجره', gloss: 'pencere', pos: 'n', silentHe: true },
  padişah: { latin: 'pâdişâh', arabic: 'پادشاه', gloss: 'padişah', pos: 'n' },
  bey: { latin: 'bey', arabic: 'بك', gloss: 'bey', pos: 'n' },
  ekmek: { latin: 'ekmek', arabic: 'اكمك', gloss: 'ekmek', pos: 'n' },
  at: { latin: 'at', arabic: 'آت', gloss: 'at', pos: 'n' },
  ad: { latin: 'ad', arabic: 'آد', gloss: 'ad, isim', pos: 'n' },
  isim: { latin: 'ism', arabic: 'اسم', gloss: 'isim', pos: 'n' },
  ses: { latin: 'sadâ', arabic: 'صدا', gloss: 'ses, sadâ', pos: 'n' },
};

const OTTOMAN_PROPER_PLACES: Record<string, OttomanLexeme> = {
  istanbul: { latin: 'İstanbul', arabic: 'استانبول', gloss: 'İstanbul', pos: 'n' },
  ankara: { latin: 'Ankara', arabic: 'آنقره', gloss: 'Ankara', pos: 'n', silentHe: true },
  bursa: { latin: 'Bursa', arabic: 'بروسه', gloss: 'Bursa', pos: 'n', silentHe: true },
  izmir: { latin: 'İzmir', arabic: 'ازمیر', gloss: 'İzmir', pos: 'n' },
  edirne: { latin: 'Edirne', arabic: 'ادرنه', gloss: 'Edirne', pos: 'n', silentHe: true },
  konya: { latin: 'Konya', arabic: 'قونیه', gloss: 'Konya', pos: 'n', silentHe: true },
  türkiye: { latin: 'Türkiye', arabic: 'توركیه', gloss: 'Türkiye', pos: 'n', silentHe: true },
  semerkant: { latin: 'Semerkand', arabic: 'سمرقند', gloss: 'Semerkant', pos: 'n' },
  semerkand: { latin: 'Semerkand', arabic: 'سمرقند', gloss: 'Semerkant', pos: 'n' },
  buhara: { latin: 'Buhârâ', arabic: 'بخارا', gloss: 'Buhara', pos: 'n' },
  tebriz: { latin: 'Tebrîz', arabic: 'تبریز', gloss: 'Tebriz', pos: 'n' },
  bağdat: { latin: 'Bağdâd', arabic: 'بغداد', gloss: 'Bağdat', pos: 'n' },
};

interface OttomanVerbStem {
  latin: string;
  arabic: string;
  gloss: string;
  silentHe?: boolean;
}

const OTTOMAN_CORE_VERBS: Record<string, OttomanVerbStem> = {
  gel: { latin: 'gel', arabic: 'كل', gloss: 'gelmek' },
  git: { latin: 'git', arabic: 'كیت', gloss: 'gitmek' },
  gid: { latin: 'gid', arabic: 'كید', gloss: 'gitmek' },
  oku: { latin: 'oku', arabic: 'اوقو', gloss: 'okumak' },
  yaz: { latin: 'yaz', arabic: 'یاز', gloss: 'yazmak' },
  gör: { latin: 'gör', arabic: 'كور', gloss: 'görmek' },
  bil: { latin: 'bil', arabic: 'بیل', gloss: 'bilmek' },
  ol: { latin: 'ol', arabic: 'اول', gloss: 'olmak' },
  ver: { latin: 'ver', arabic: 'ویر', gloss: 'vermek' },
  al: { latin: 'al', arabic: 'آل', gloss: 'almak' },
  sev: { latin: 'sev', arabic: 'سو', gloss: 'sevmek' },
  de: { latin: 'de', arabic: 'دی', gloss: 'demek' },
  di: { latin: 'di', arabic: 'دی', gloss: 'demek' },
  et: { latin: 'et', arabic: 'ایت', gloss: 'etmek' },
  ed: { latin: 'ed', arabic: 'اید', gloss: 'etmek' },
  yap: { latin: 'yap', arabic: 'یاپ', gloss: 'yapmak' },
  kal: { latin: 'kal', arabic: 'قال', gloss: 'kalmak' },
  kalk: { latin: 'kalk', arabic: 'قالق', gloss: 'kalkmak' },
  tut: { latin: 'tut', arabic: 'طوت', gloss: 'tutmak' },
  dur: { latin: 'dur', arabic: 'طور', gloss: 'durmak' },
  sor: { latin: 'sor', arabic: 'صور', gloss: 'sormak' },
  sat: { latin: 'sat', arabic: 'صات', gloss: 'satmak' },
  söyle: { latin: 'söyle', arabic: 'سویله', gloss: 'söylemek', silentHe: true },
  öğren: { latin: 'öğren', arabic: 'اوكرن', gloss: 'öğrenmek' },
  öğret: { latin: 'öğret', arabic: 'اوكرت', gloss: 'öğretmek' },
  dinle: { latin: 'diñle', arabic: 'دیكله', gloss: 'dinlemek', silentHe: true },
  anla: { latin: 'añla', arabic: 'آكلا', gloss: 'anlamak' },
  çalış: { latin: 'çalış', arabic: 'چالش', gloss: 'çalışmak' },
  yaşa: { latin: 'yaşa', arabic: 'یاشا', gloss: 'yaşamak' },
  iste: { latin: 'iste', arabic: 'ایسته', gloss: 'istemek', silentHe: true },
  başla: { latin: 'başla', arabic: 'باشلا', gloss: 'başlamak' },
  bekle: { latin: 'bekle', arabic: 'بكله', gloss: 'beklemek', silentHe: true },
  bul: { latin: 'bul', arabic: 'بول', gloss: 'bulmak' },
  çık: { latin: 'çık', arabic: 'چیق', gloss: 'çıkmak' },
  gir: { latin: 'gir', arabic: 'كیر', gloss: 'girmek' },
  dön: { latin: 'dön', arabic: 'دون', gloss: 'dönmek' },
  geç: { latin: 'geç', arabic: 'كچ', gloss: 'geçmek' },
  getir: { latin: 'getir', arabic: 'كتیر', gloss: 'getirmek' },
  götür: { latin: 'götür', arabic: 'كوتور', gloss: 'götürmek' },
  bak: { latin: 'bak', arabic: 'باق', gloss: 'bakmak' },
  iç: { latin: 'iç', arabic: 'ایچ', gloss: 'içmek' },
  in: { latin: 'in', arabic: 'این', gloss: 'inmek' },
  koru: { latin: 'koru', arabic: 'قورو', gloss: 'korumak' },
  uyu: { latin: 'uyu', arabic: 'اویو', gloss: 'uyumak' },
  otur: { latin: 'otur', arabic: 'اوطور', gloss: 'oturmak' },
};

const ALL_VOWELS = new Set(['a', 'â', 'e', 'ı', 'i', 'î', 'o', 'ö', 'u', 'û', 'ü']);
const BACK_VOWELS = new Set(['a', 'â', 'ı', 'o', 'u', 'û']);

function endsWithVowel(word: string): boolean {
  if (!word) return false;
  return ALL_VOWELS.has(toTrLower(word[word.length - 1]));
}

function endsWithSilentHe(arabic: string): boolean {
  return arabic.endsWith('ه');
}

function isCapitalizedWord(raw: string): boolean {
  if (!raw) return false;
  const first = raw[0];
  return first !== toTrLower(first) && first === first.toLocaleUpperCase('tr-TR');
}

/**
 * Deterministic Modern Turkish / Latin -> Ottoman Arabic-Persian converter
 * for proper nouns and fallback words (guidelines-tr-ota.md §2–§5).
 */
export function latinToOttomanArabic(latinInput: string): string {
  const clean = latinInput.trim();
  if (!clean) return '';
  if (clean.includes(' ')) {
    return clean
      .split(/\s+/)
      .map((p) => latinToOttomanArabic(p))
      .join(' ');
  }

  const lower = toTrLower(clean).replace(/^[-+]+|[-+]+$/g, '');
  if (!lower) return '';

  const back = isBackHarmonic(lower);
  let out = '';

  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    const isFirst = i === 0;
    const isLast = i === lower.length - 1;

    switch (ch) {
      case 'a':
      case 'â':
        out += isFirst ? 'آ' : 'ا';
        break;
      case 'e':
        if (isFirst) out += 'ا';
        else if (isLast) out += 'ه';
        // medial 'e' omitted in Ottoman orthography
        break;
      case 'ı':
      case 'i':
      case 'î':
        out += isFirst ? 'ای' : 'ی';
        break;
      case 'o':
      case 'ö':
      case 'u':
      case 'û':
      case 'ü':
        out += isFirst ? 'او' : 'و';
        break;
      case 'b':
        out += 'ب';
        break;
      case 'p':
        out += 'پ';
        break;
      case 't':
        out += isFirst && back ? 'ط' : 'ت';
        break;
      case 'c':
        out += 'ج';
        break;
      case 'ç':
        out += 'چ';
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
        out += back && isFirst ? 'ص' : 'س';
        break;
      case 'ş':
        out += 'ش';
        break;
      case 'ğ':
        out += back ? 'غ' : 'ك';
        break;
      case 'k':
        out += back ? 'ق' : 'ك';
        break;
      case 'g':
        out += back ? 'غ' : 'ك';
        break;
      case 'ñ':
        out += 'ك';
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
      default:
        break;
    }
  }

  return out;
}

function finalizeOttomanWord(
  source: string,
  morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }>,
  turkishGloss: string,
  matchType: MatchType,
  sourceIds: string[],
  sourceSpans: SourceSpan[],
): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  const finalized: TranslatedMorpheme[] = morphemes.map((m, idx) => {
    const prev = idx > 0 ? morphemes[idx - 1] : null;
    const next = idx < morphemes.length - 1 ? morphemes[idx + 1] : null;
    const prevConnects =
      prev !== null &&
      !prev.arabic.endsWith(ZWNJ) &&
      !endsWithSilentHe(prev.arabic) &&
      endsWithConnectingArabic(prev.arabic);
    const selfConnects =
      next !== null &&
      !m.arabic.endsWith(ZWNJ) &&
      !endsWithSilentHe(m.arabic) &&
      endsWithConnectingArabic(m.arabic);

    return {
      arabic: m.arabic,
      arabicDisplay: formatMorphemeArabicDisplay(m.arabic.replace(/\u200C/g, ''), prevConnects, selfConnects),
      latin: m.latin,
      label: m.label,
      role: m.role,
    };
  });

  const fullLatin = morphemes.map((m) => m.latin.replace(/^-/, '')).join('');
  const fullArabic = morphemes.map((m) => m.arabic).join('');
  const { ltr, rtl } = buildMorphemeRubySyllables(fullLatin, finalized);

  return {
    word: {
      source,
      latin: fullLatin,
      arabic: fullArabic,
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

function resolveNounStem(
  stemLower: string,
  lexicon: CompactLexicon | null,
  coreOnly = false,
): { lex: OttomanLexeme; sourceIds: string[] } | null {
  const norm = normalizeTurkishKey(stemLower);
  const direct = OTTOMAN_CORE_WORDS[stemLower] ?? OTTOMAN_CORE_WORDS[norm];
  if (direct) {
    return { lex: direct, sourceIds: ['kamus_i_turki_1901'] };
  }

  // Restore Turkish consonant softening & vowel drop (kitab -> kitap, tac -> taç, gönl -> gönül, şehr -> şehir, ağac -> ağaç, mektub -> mektup)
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
  if (stemLower === 'ism') candidates.push('isim');
  if (stemLower === 'fikr') candidates.push('fikir');
  if (stemLower === 'sabr') candidates.push('sabır');
  if (stemLower === 'vakt') candidates.push('vakit');
  if (stemLower === 'ömr') candidates.push('ömür');
  if (stemLower === 'oğl') candidates.push('oğul');
  if (stemLower === 'ağz') candidates.push('ağız');

  for (const cand of candidates) {
    const core = OTTOMAN_CORE_WORDS[cand];
    if (core) {
      return { lex: core, sourceIds: ['kamus_i_turki_1901'] };
    }
  }

  if (coreOnly) return null;

  if (lexicon && stemLower.length >= 3) {
    for (const cand of candidates) {
      const hit = lookupLexicon(lexicon, cand, ['n', 'a', 'd', 'p']);
      if (hit && hit.arabic && !hit.arabic.includes(' ')) {
        return {
          lex: {
            latin: hit.latin || cand,
            arabic: hit.arabic,
            gloss: hit.gloss.split(',')[0].trim() || cand,
            pos: 'n',
            silentHe: endsWithSilentHe(hit.arabic),
          },
          sourceIds: hit.sourceIds.length > 0 ? hit.sourceIds : ['enwikt_ota'],
        };
      }
    }
  }

  return null;
}

function resolveVerbStem(
  stemLower: string,
  lexicon: CompactLexicon | null,
): { stem: OttomanVerbStem; sourceIds: string[] } | null {
  if (!stemLower) return null;
  const direct = OTTOMAN_CORE_VERBS[stemLower];
  if (direct) return { stem: direct, sourceIds: ['kamus_i_turki_1901'] };

  // Handle softening / vowel narrowing before -yor (gid -> git, ed -> et, geliy -> gel, okuy -> oku, söylüy -> söyle, anlıy -> anla)
  const candidates: string[] = [stemLower];
  if (stemLower.endsWith('d')) candidates.push(`${stemLower.slice(0, -1)}t`);
  if (stemLower.endsWith('ı')) candidates.push(`${stemLower.slice(0, -1)}a`);
  if (stemLower.endsWith('i')) candidates.push(`${stemLower.slice(0, -1)}e`);
  if (stemLower.endsWith('u')) candidates.push(`${stemLower.slice(0, -1)}a`, `${stemLower.slice(0, -1)}o`);
  if (stemLower.endsWith('ü')) candidates.push(`${stemLower.slice(0, -1)}e`, `${stemLower.slice(0, -1)}ö`);

  for (const cand of candidates) {
    if (OTTOMAN_CORE_VERBS[cand]) {
      return { stem: OTTOMAN_CORE_VERBS[cand], sourceIds: ['kamus_i_turki_1901'] };
    }
  }

  if (lexicon) {
    for (const cand of candidates) {
      const back = isBackHarmonic(cand);
      const inf = `${cand}${back ? 'mak' : 'mek'}`;
      const hit = lookupLexicon(lexicon, inf, ['v']);
      if (hit && hit.arabic) {
        const arabicStem = hit.arabic.replace(/(مق|مك)$/, '').replace(/\u200C$/, '');
        if (arabicStem) {
          return {
            stem: {
              latin: cand,
              arabic: arabicStem,
              gloss: inf,
              silentHe: endsWithSilentHe(arabicStem),
            },
            sourceIds: hit.sourceIds.length > 0 ? hit.sourceIds : ['enwikt_ota'],
          };
        }
      }
    }
  }

  return null;
}

interface ParsedSuffix {
  src: string;
  latin: string;
  arabic: string;
  label: string;
  role: MorphemeRole;
}

function attachZwnjIfSilentHe(prevArabic: string, nextArabic: string): string {
  if (endsWithSilentHe(prevArabic) && !nextArabic.startsWith(ZWNJ)) {
    return `${ZWNJ}${nextArabic}`;
  }
  return nextArabic;
}

function parseOttomanNominalSuffixes(
  suffixRaw: string,
  targetEndsVowel: boolean,
): ParsedSuffix[] | null {
  let rem = toTrLower(suffixRaw);
  const stack: ParsedSuffix[] = [];

  // 1. Copula (-dır/-dir/-dur/-dür/-tır/-tir/-tur/-tür)
  const copulaMatch = rem.match(/(d[ıiuü]r|t[ıiuü]r)$/);
  if (copulaMatch) {
    const s = copulaMatch[1];
    stack.unshift({ src: s, latin: `-${s}`, arabic: 'در', label: '-dır', role: 'copula' });
    rem = rem.slice(0, -s.length);
  } else {
    const copPerson = rem.match(/(s[ıiuü]n[ıiuü]z|s[ıiuü]n)$/);
    if (copPerson) {
      const s = copPerson[1];
      const isPlural = s.length > 3;
      stack.unshift({
        src: s,
        latin: `-${s.replace(/n/, 'ñ')}`,
        arabic: isPlural ? 'سكز' : 'سك',
        label: isPlural ? 'siz' : 'sen',
        role: 'person',
      });
      rem = rem.slice(0, -s.length);
    }
  }

  // 2. Relativizer -ki / -kü
  const kiMatch = rem.match(/(k[iü])$/);
  if (kiMatch) {
    const s = kiMatch[1];
    stack.unshift({ src: s, latin: `-${s}`, arabic: 'كی', label: '-ki', role: 'person' });
    rem = rem.slice(0, -s.length);
  }

  // 3. Case suffixes (guard against stripping the vowel off 3SG possessive -sı/-si/-su/-sü!)
  const casePatterns: Array<{ re: RegExp; map: (s: string, prevV: boolean) => ParsedSuffix }> = [
    {
      re: /(d[ae]n|t[ae]n)$/,
      map: (s) => ({ src: s, latin: `-${s.replace(/^t/, 'd')}`, arabic: 'دن', label: '-dan', role: 'person' }),
    },
    {
      re: /(d[ae]|t[ae])$/,
      map: (s) => ({ src: s, latin: `-${s.replace(/^t/, 'd')}`, arabic: 'ده', label: '-da', role: 'person' }),
    },
    {
      re: /(n[ıiuü]n|[ıiuü]n)$/,
      map: (s) => ({
        src: s,
        latin: `-${s.replace(/n$/, 'ñ')}`,
        arabic: s.startsWith('n') ? 'نك' : 'ك',
        label: 'ilgi',
        role: 'person',
      }),
    },
    {
      re: /(yl[ae]|l[ae])$/,
      map: (s) => ({
        src: s,
        latin: `-${s}`,
        arabic: s.startsWith('y') ? 'یله' : 'له',
        label: 'ile',
        role: 'person',
      }),
    },
    {
      re: /(y[ae]|[ae])$/,
      map: (s, prevV) => ({
        src: s,
        latin: `-${s}`,
        arabic: s.startsWith('y') || prevV ? 'یه' : 'ه',
        label: '-a',
        role: 'person',
      }),
    },
    {
      re: /(y[ıiuü]|n[ıiuü]|[ıiuü])$/,
      map: (s) => ({
        src: s,
        latin: `-${s}`,
        arabic: s.startsWith('y') ? 'یی' : s.startsWith('n') ? 'نی' : 'ی',
        label: 'belirtme',
        role: 'person',
      }),
    },
  ];

  // Try matching case if remaining is not purely a 3SG possessive (-sı/-si/-su/-sü)
  if (!/^s[ıiuü]$/.test(rem)) {
    for (const cp of casePatterns) {
      const m = rem.match(cp.re);
      if (m) {
        const s = m[1];
        const before = rem.slice(0, -s.length);
        // Guard: don't strip single -ı/-i/-a/-e if it belongs to possessive (-m/-n/-l/-s)
        if (before.length === 0 || !/(m|n|l|s)$/.test(before) || s.length >= 2) {
          const prevV = before.length > 0 ? endsWithVowel(before) : targetEndsVowel;
          stack.unshift(cp.map(s, prevV));
          rem = before;
          break;
        }
      }
    }
  }

  // 4. Possessive suffixes
  const possPatterns: Array<{ re: RegExp; map: (s: string) => ParsedSuffix }> = [
    {
      re: /(l[ae]r[ıi])$/,
      map: (s) => ({ src: s, latin: `-${s}`, arabic: 'لری', label: 'onların', role: 'person' }),
    },
    {
      re: /([ıiuü]?m[ıiuü]z)$/,
      map: (s) => ({ src: s, latin: `-${s}`, arabic: 'مز', label: 'bizim', role: 'person' }),
    },
    {
      re: /([ıiuü]?n[ıiuü]z)$/,
      map: (s) => ({
        src: s,
        latin: `-${s.replace(/n/, 'ñ')}`,
        arabic: 'كز',
        label: 'sizin',
        role: 'person',
      }),
    },
    {
      re: /([ıiuü]?m)$/,
      map: (s) => ({ src: s, latin: `-${s}`, arabic: 'م', label: 'benim', role: 'person' }),
    },
    {
      re: /([ıiuü]?n)$/,
      map: (s) => ({
        src: s,
        latin: `-${s.replace(/n$/, 'ñ')}`,
        arabic: 'ك',
        label: 'senin',
        role: 'person',
      }),
    },
    {
      re: /(s[ıiuü]|[ıiuü])$/,
      map: (s) => ({
        src: s,
        latin: targetEndsVowel && s.startsWith('s') ? `-${s}` : `-${s.replace(/^s/, '')}`,
        arabic: targetEndsVowel && s.startsWith('s') ? 'سی' : 'ی',
        label: 'onun',
        role: 'person',
      }),
    },
  ];

  for (const pp of possPatterns) {
    const m = rem.match(pp.re);
    if (m) {
      const s = m[1];
      stack.unshift(pp.map(s));
      rem = rem.slice(0, -s.length);
      break;
    }
  }

  // 5. Plural (-lar / -ler)
  const plurMatch = rem.match(/(l[ae]r)$/);
  if (plurMatch) {
    const s = plurMatch[1];
    stack.unshift({ src: s, latin: `-${s}`, arabic: 'لر', label: 'çoğul', role: 'person' });
    rem = rem.slice(0, -s.length);
  }

  // 6. Common derivational (-lık/-lik, -sız/-siz, -lı/-li, -cı/-ci/-çı/-çi, -ca/-ce/-ça/-çe)
  if (rem.length > 0) {
    const derivMap: Array<{ re: RegExp; make: (s: string) => ParsedSuffix }> = [
      {
        re: /^(l[ıiuü]k)$/,
        make: (s) => ({
          src: s,
          latin: `-${s}`,
          arabic: BACK_VOWELS.has(s[1]) ? 'لق' : 'لك',
          label: '-lık',
          role: 'root',
        }),
      },
      {
        re: /^(s[ıiuü]z)$/,
        make: (s) => ({ src: s, latin: `-${s}`, arabic: 'سز', label: '-sız', role: 'root' }),
      },
      {
        re: /^(l[ıiuü])$/,
        make: (s) => ({ src: s, latin: `-${s}`, arabic: 'لی', label: '-lı', role: 'root' }),
      },
      {
        re: /^([cç][ıiuü])$/,
        make: (s) => ({ src: s, latin: `-${s}`, arabic: 'جی', label: '-cı', role: 'root' }),
      },
      {
        re: /^([cç][ae])$/,
        make: (s) => ({ src: s, latin: `-${s}`, arabic: 'جه', label: '-ca', role: 'root' }),
      },
    ];
    for (const dm of derivMap) {
      if (dm.re.test(rem)) {
        stack.unshift(dm.make(rem));
        rem = '';
        break;
      }
    }
  }

  if (rem.length > 0 || stack.length === 0) return null;
  return stack;
}

function tryOttomanVerb(
  rawWord: string,
  lexicon: CompactLexicon | null,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } | null {
  const lower = toTrLower(rawWord);

  // 1. Present progressive: -(I)yor + person (try vowel-ending stem like oku+yor before consonant stem like gel+iyor)
  const yorTailMatch = lower.match(/^(.+?)(yor)(um|sun|uz|sunuz|lar|du|dum|dun|duk|dunuz|dular)?$/);
  if (yorTailMatch) {
    const [, beforeYor, yorLiteral, persPart] = yorTailMatch;
    const candidates: Array<{ stemPart: string; negPart: string; yorPart: string }> = [];
    // Case A: negative -mı/-mi/-mu/-mü + yor
    const negM = beforeYor.match(/^(.+?)(m[ıiuü])$/);
    if (negM && negM[1].length >= 2) {
      candidates.push({ stemPart: negM[1], negPart: negM[2], yorPart: yorLiteral });
    }
    // Case B: vowel-final verb stem + yor (oku + yor)
    candidates.push({ stemPart: beforeYor, negPart: '', yorPart: yorLiteral });
    // Case C: consonant-final verb stem + linking vowel + yor (gel + iyor, öğret + iyor)
    if (beforeYor.length >= 3 && /[ıiuü]$/.test(beforeYor)) {
      candidates.push({
        stemPart: beforeYor.slice(0, -1),
        negPart: '',
        yorPart: `${beforeYor[beforeYor.length - 1]}${yorLiteral}`,
      });
    }

    for (const cand of candidates) {
      const resolved = resolveVerbStem(cand.stemPart, lexicon);
      if (!resolved) continue;

      const morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
        {
          arabic: resolved.stem.arabic,
          latin: resolved.stem.latin,
          label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
          role: 'root',
        },
      ];
      const spans: SourceSpan[] = [{ text: rawWord.slice(0, cand.stemPart.length), role: 'root' }];
      let cursor = cand.stemPart.length;

      if (cand.negPart) {
        morphemes.push({ arabic: 'م', latin: `-${cand.negPart}`, label: 'olumsuz', role: 'tense' });
        spans.push({ text: rawWord.slice(cursor, cursor + cand.negPart.length), role: 'tense' });
        cursor += cand.negPart.length;
      }

      const prevAr = morphemes[morphemes.length - 1].arabic;
      morphemes.push({
        arabic: attachZwnjIfSilentHe(prevAr, 'یور'),
        latin: `-${cand.yorPart}`,
        label: 'şimdiki',
        role: 'tense',
      });
      spans.push({ text: rawWord.slice(cursor, cursor + cand.yorPart.length), role: 'tense' });
      cursor += cand.yorPart.length;

      if (persPart) {
        const persMap: Record<string, { lat: string; ar: string; lbl: string }> = {
          um: { lat: '-um', ar: 'م', lbl: 'ben' },
          sun: { lat: '-suñ', ar: 'سك', lbl: 'sen' },
          uz: { lat: '-uz', ar: 'ز', lbl: 'biz' },
          sunuz: { lat: '-suñuz', ar: 'سكز', lbl: 'siz' },
          lar: { lat: '-lar', ar: 'لر', lbl: 'onlar' },
          du: { lat: '-du', ar: 'دی', lbl: 'hikâye' },
          dum: { lat: '-dum', ar: 'دم', lbl: 'ben' },
          dun: { lat: '-duñ', ar: 'دك', lbl: 'sen' },
          duk: { lat: '-duk', ar: 'دق', lbl: 'biz' },
          dunuz: { lat: '-duñuz', ar: 'دكز', lbl: 'siz' },
          dular: { lat: '-dular', ar: 'دیلر', lbl: 'onlar' },
        };
        const pm = persMap[persPart];
        if (pm) {
          morphemes.push({ arabic: pm.ar, latin: pm.lat, label: pm.lbl, role: 'person' });
          spans.push({ text: rawWord.slice(cursor), role: 'person' });
        }
      }

      return finalizeOttomanWord(
        rawWord,
        morphemes,
        resolved.stem.gloss,
        'morphological',
        resolved.sourceIds,
        spans,
      );
    }
  }

  // 2. Definite Past: -(ma/me) + dı/di/du/dü/tı/ti/tu/tü + (m|n|k|nız/niz/nuz/nüz|lar/ler)
  const pastMatch = lower.match(
    /^(.+?)(m[ae])?([dt][ıiuü])(m|n|k|n[ıiuü]z|l[ae]r)?$/,
  );
  if (pastMatch) {
    const [, stemPart, negPart, tensePart, persPart] = pastMatch;
    if (stemPart.length >= 2) {
      const resolved = resolveVerbStem(stemPart, lexicon);
      if (resolved) {
        const morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
          {
            arabic: resolved.stem.arabic,
            latin: resolved.stem.latin,
            label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
            role: 'root',
          },
        ];
        const spans: SourceSpan[] = [{ text: rawWord.slice(0, stemPart.length), role: 'root' }];
        let cursor = stemPart.length;

        if (negPart) {
          morphemes.push({
            arabic: attachZwnjIfSilentHe(morphemes[0].arabic, 'مه'),
            latin: `-${negPart}`,
            label: 'olumsuz',
            role: 'tense',
          });
          spans.push({ text: rawWord.slice(cursor, cursor + negPart.length), role: 'tense' });
          cursor += negPart.length;
        }

        const isBack = BACK_VOWELS.has(tensePart[1]);
        // Classical Ottoman: yazdım -> یازدم, geldi -> كلدی, geldiniz -> كلدیكز
        const pastAr = persPart === 'm' || persPart === 'n' || persPart === 'k' ? 'د' : 'دی';
        morphemes.push({
          arabic: attachZwnjIfSilentHe(morphemes[morphemes.length - 1].arabic, pastAr),
          latin: `-${tensePart.replace(/^t/, 'd')}`,
          label: 'geçmiş',
          role: 'tense',
        });
        spans.push({ text: rawWord.slice(cursor, cursor + tensePart.length), role: 'tense' });
        cursor += tensePart.length;

        if (persPart) {
          let pAr = '';
          let pLat = `-${persPart}`;
          let pLbl = 'kişi';
          if (persPart === 'm') {
            pAr = 'م';
            pLbl = 'ben';
          } else if (persPart === 'n') {
            pAr = 'ك';
            pLat = '-ñ';
            pLbl = 'sen';
          } else if (persPart === 'k') {
            pAr = isBack ? 'ق' : 'ك';
            pLbl = 'biz';
          } else if (persPart.startsWith('n')) {
            pAr = 'كز';
            pLat = `-${persPart.replace(/^n/, 'ñ')}`;
            pLbl = 'siz';
          } else {
            pAr = 'لر';
            pLbl = 'onlar';
          }
          morphemes.push({ arabic: pAr, latin: pLat, label: pLbl, role: 'person' });
          spans.push({ text: rawWord.slice(cursor), role: 'person' });
        }

        return finalizeOttomanWord(
          rawWord,
          morphemes,
          resolved.stem.gloss,
          'morphological',
          resolved.sourceIds,
          spans,
        );
      }
    }
  }

  // 3. Evidential Past (-mış/-miş/-muş/-müş)
  const misMatch = lower.match(
    /^(.+?)(m[ae])?(m[ıiuü]ş)(t[ıiuü]r|d[ıiuü]r|[ıiuü]m|s[ıiuü]n|[ıiuü]z|s[ıiuü]n[ıiuü]z|l[ae]r)?$/,
  );
  if (misMatch) {
    const [, stemPart, negPart, misPart, tail] = misMatch;
    if (stemPart.length >= 2) {
      const resolved = resolveVerbStem(stemPart, lexicon);
      if (resolved) {
        const morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
          {
            arabic: resolved.stem.arabic,
            latin: resolved.stem.latin,
            label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
            role: 'root',
          },
        ];
        const spans: SourceSpan[] = [{ text: rawWord.slice(0, stemPart.length), role: 'root' }];
        let cursor = stemPart.length;

        if (negPart) {
          morphemes.push({ arabic: 'مه', latin: `-${negPart}`, label: 'olumsuz', role: 'tense' });
          spans.push({ text: rawWord.slice(cursor, cursor + negPart.length), role: 'tense' });
          cursor += negPart.length;
        }
        morphemes.push({
          arabic: attachZwnjIfSilentHe(morphemes[morphemes.length - 1].arabic, 'مش'),
          latin: `-${misPart}`,
          label: 'duyulan',
          role: 'tense',
        });
        spans.push({ text: rawWord.slice(cursor, cursor + misPart.length), role: 'tense' });
        cursor += misPart.length;

        if (tail) {
          if (tail.endsWith('r')) {
            morphemes.push({ arabic: 'در', latin: `-${tail}`, label: '-dır', role: 'copula' });
            spans.push({ text: rawWord.slice(cursor), role: 'copula' });
          } else {
            const arMap: Record<string, [string, string, string]> = {
              ım: ['م', '-ım', 'ben'],
              im: ['م', '-im', 'ben'],
              um: ['م', '-um', 'ben'],
              üm: ['م', '-üm', 'ben'],
              ız: ['ز', '-ız', 'biz'],
              iz: ['ز', '-iz', 'biz'],
              uz: ['ز', '-uz', 'biz'],
              üz: ['ز', '-üz', 'biz'],
              lar: ['لر', '-lar', 'onlar'],
              ler: ['لر', '-ler', 'onlar'],
            };
            const hit = arMap[tail];
            const ar = hit ? hit[0] : tail.length > 3 ? 'سكز' : 'سك';
            const lat = hit ? hit[1] : `-${tail.replace(/n/, 'ñ')}`;
            const lbl = hit ? hit[2] : tail.length > 3 ? 'siz' : 'sen';
            morphemes.push({ arabic: ar, latin: lat, label: lbl, role: 'person' });
            spans.push({ text: rawWord.slice(cursor), role: 'person' });
          }
        }

        return finalizeOttomanWord(
          rawWord,
          morphemes,
          resolved.stem.gloss,
          'morphological',
          resolved.sourceIds,
          spans,
        );
      }
    }
  }

  // 4. Future (-acak/-ecek/-yacak/-yecek)
  const futMatch = lower.match(
    /^(.+?)(m[ae])?(y?[ae]c[ae][kğ])([ıi]m|s[ıi]n|[ıi]z|s[ıi]n[ıi]z|l[ae]r|t[ıi]r)?$/,
  );
  if (futMatch) {
    const [, stemPart, negPart, futPart, tail] = futMatch;
    if (stemPart.length >= 2) {
      const resolved = resolveVerbStem(stemPart, lexicon);
      if (resolved) {
        const isBack = futPart.includes('a');
        const startsY = futPart.startsWith('y');
        const futAr = isBack ? (startsY ? 'یاجق' : 'اجق') : startsY ? 'یه‌جك' : 'ه‌جك';
        const morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
          {
            arabic: resolved.stem.arabic,
            latin: resolved.stem.latin,
            label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
            role: 'root',
          },
        ];
        const spans: SourceSpan[] = [{ text: rawWord.slice(0, stemPart.length), role: 'root' }];
        let cursor = stemPart.length;

        if (negPart) {
          morphemes.push({ arabic: 'مه', latin: `-${negPart}`, label: 'olumsuz', role: 'tense' });
          spans.push({ text: rawWord.slice(cursor, cursor + negPart.length), role: 'tense' });
          cursor += negPart.length;
        }
        morphemes.push({
          arabic: attachZwnjIfSilentHe(morphemes[morphemes.length - 1].arabic, futAr),
          latin: `-${futPart}`,
          label: 'gelecek',
          role: 'tense',
        });
        spans.push({ text: rawWord.slice(cursor, cursor + futPart.length), role: 'tense' });
        cursor += futPart.length;

        if (tail) {
          const isCop = tail.endsWith('r');
          const role: MorphemeRole = isCop ? 'copula' : 'person';
          const ar = isCop
            ? 'در'
            : tail.endsWith('m')
              ? 'م'
              : tail.endsWith('r')
                ? 'لر'
                : tail.endsWith('z') && tail.startsWith('s')
                  ? 'سكز'
                  : tail.startsWith('s')
                    ? 'سك'
                    : 'ز';
          morphemes.push({
            arabic: ar,
            latin: `-${tail.replace(/n/, 'ñ')}`,
            label: isCop ? '-dır' : 'kişi',
            role,
          });
          spans.push({ text: rawWord.slice(cursor), role });
        }

        return finalizeOttomanWord(
          rawWord,
          morphemes,
          resolved.stem.gloss,
          'morphological',
          resolved.sourceIds,
          spans,
        );
      }
    }
  }

  // 5. Infinitive (-mak / -mek)
  const infMatch = lower.match(/^(.+?)(m[ae]k)$/);
  if (infMatch && infMatch[1].length >= 2) {
    const [, stemPart, infPart] = infMatch;
    const resolved = resolveVerbStem(stemPart, lexicon);
    if (resolved) {
      const infAr = infPart === 'mak' ? 'مق' : 'مك';
      return finalizeOttomanWord(
        rawWord,
        [
          {
            arabic: resolved.stem.arabic,
            latin: resolved.stem.latin,
            label: resolved.stem.gloss.replace(/(mak|mek)$/, ''),
            role: 'root',
          },
          {
            arabic: attachZwnjIfSilentHe(resolved.stem.arabic, infAr),
            latin: `-${infPart}`,
            label: 'mastar',
            role: 'tense',
          },
        ],
        resolved.stem.gloss,
        'morphological',
        resolved.sourceIds,
        [
          { text: rawWord.slice(0, stemPart.length), role: 'root' },
          { text: rawWord.slice(stemPart.length), role: 'tense' },
        ],
      );
    }
  }

  return null;
}

/**
 * Translates a single Modern Turkish word into Ottoman Turkish with full
 * morpheme breakdown, source span coloring, and proper-noun protection.
 */
export function translateOttomanWord(
  rawWord: string,
  lexicon: CompactLexicon | null,
  sentenceWordIndex: number,
): { word: TranslatedWord; sourceSpans: SourceSpan[] } {
  // 1. Apostrophe proper nouns (İstanbul'da, Arda'ya, Arda'nın, Ankara'ya)
  const aposIdx = rawWord.search(/['’]/);
  if (aposIdx > 0) {
    const stemRaw = rawWord.slice(0, aposIdx);
    const aposChar = rawWord[aposIdx];
    const suffixRaw = rawWord.slice(aposIdx + 1);
    const stemKey = normalizeTurkishKey(stemRaw);
    const curatedPlace = OTTOMAN_PROPER_PLACES[stemKey];

    const rootLatin = curatedPlace ? curatedPlace.latin : stemRaw;
    const rootArabic = curatedPlace ? curatedPlace.arabic : latinToOttomanArabic(stemRaw);
    const rootGloss = curatedPlace ? curatedPlace.gloss : 'özel isim';

    const parsedSuffixes = suffixRaw
      ? parseOttomanNominalSuffixes(suffixRaw, endsWithVowel(stemRaw))
      : null;

    if (parsedSuffixes && parsedSuffixes.length > 0) {
      const morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
        { arabic: rootArabic, latin: rootLatin, label: curatedPlace ? rootGloss : 'özel isim', role: 'root' },
      ];
      const spans: SourceSpan[] = [
        { text: `${stemRaw}${aposChar}`, role: 'root' },
      ];

      let cursor = aposIdx + 1;
      for (const sf of parsedSuffixes) {
        const prevAr = morphemes[morphemes.length - 1].arabic;
        morphemes.push({
          arabic: attachZwnjIfSilentHe(prevAr, sf.arabic),
          latin: sf.latin,
          label: sf.label,
          role: sf.role,
        });
        spans.push({ text: rawWord.slice(cursor, cursor + sf.src.length), role: sf.role });
        cursor += sf.src.length;
      }

      return finalizeOttomanWord(
        rawWord,
        morphemes,
        rootGloss,
        'proper',
        curatedPlace ? ['kamus_i_turki_1901'] : [],
        spans,
      );
    }

    return finalizeOttomanWord(
      rawWord,
      [{ arabic: rootArabic, latin: rawWord, label: 'özel isim', role: 'root' }],
      rootGloss,
      'proper',
      curatedPlace ? ['kamus_i_turki_1901'] : [],
      [{ text: rawWord, role: 'root' }],
    );
  }

  const lower = toTrLower(rawWord);
  const norm = normalizeTurkishKey(rawWord);

  // 2. Direct curated core words or known places
  const directPlace = OTTOMAN_PROPER_PLACES[norm];
  if (directPlace && isCapitalizedWord(rawWord)) {
    return finalizeOttomanWord(
      rawWord,
      [{ arabic: directPlace.arabic, latin: directPlace.latin, label: directPlace.gloss, role: 'root' }],
      directPlace.gloss,
      'proper',
      ['kamus_i_turki_1901'],
      [{ text: rawWord, role: 'root' }],
    );
  }

  const directCore = OTTOMAN_CORE_WORDS[lower] ?? OTTOMAN_CORE_WORDS[norm];
  if (directCore) {
    return finalizeOttomanWord(
      rawWord,
      [{ arabic: directCore.arabic, latin: directCore.latin, label: directCore.gloss, role: 'root' }],
      directCore.gloss,
      'lexicon',
      ['kamus_i_turki_1901'],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 3. Direct 17,543-entry Ottoman lexicon lookup (before stripping, for exact uninflected words)
  const directLex = lookupLexicon(lexicon, lower);
  const isMidSentenceCap = sentenceWordIndex > 0 && isCapitalizedWord(rawWord);

  if (isMidSentenceCap && !directLex) {
    const ar = latinToOttomanArabic(rawWord);
    return finalizeOttomanWord(
      rawWord,
      [{ arabic: ar, latin: rawWord, label: 'özel isim', role: 'root' }],
      'özel isim',
      'proper',
      [],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 4. Try verb conjugation first (e.g. "geldiniz", "okuyorum", "yazdım", "öğretiyor")
  const verbResult = tryOttomanVerb(rawWord, lexicon);
  if (verbResult) {
    return verbResult;
  }

  // 5. Try nominal inflection: check curated core stems FIRST so "hâliniz" -> "hâl+iniz" (not "hali+niz")
  // and "sözleri" -> "söz+ler+i" (not "sözler+i"), and protect capitalized proper names (e.g. "Arda")
  const passModes: readonly boolean[] = isCapitalizedWord(rawWord) ? [true] : [true, false];
  for (const coreOnly of passModes) {
    for (let split = lower.length - 1; split >= 2; split -= 1) {
      const stemPart = lower.slice(0, split);
      const suffixPart = lower.slice(split);
      const stemRes = resolveNounStem(stemPart, lexicon, coreOnly);
      if (!stemRes) continue;
      const parsed = parseOttomanNominalSuffixes(suffixPart, endsWithVowel(stemRes.lex.latin));
      if (!parsed) continue;

      const morphemes: Array<{ arabic: string; latin: string; label: string; role: MorphemeRole }> = [
        {
          arabic: stemRes.lex.arabic,
          latin: stemRes.lex.latin,
          label: stemRes.lex.gloss,
          role: 'root',
        },
      ];
      const spans: SourceSpan[] = [{ text: rawWord.slice(0, split), role: 'root' }];
      let cursor = split;

      for (const sf of parsed) {
        const prevAr = morphemes[morphemes.length - 1].arabic;
        morphemes.push({
          arabic: attachZwnjIfSilentHe(prevAr, sf.arabic),
          latin: sf.latin,
          label: sf.label,
          role: sf.role,
        });
        spans.push({ text: rawWord.slice(cursor, cursor + sf.src.length), role: sf.role });
        cursor += sf.src.length;
      }

      return finalizeOttomanWord(
        rawWord,
        morphemes,
        stemRes.lex.gloss,
        'morphological',
        stemRes.sourceIds,
        spans,
      );
    }
  }

  // 6. Direct lexicon hit (if not inflected)
  if (directLex && directLex.arabic) {
    const shortGloss = directLex.gloss.split(',')[0].trim() || lower;
    return finalizeOttomanWord(
      rawWord,
      [{ arabic: directLex.arabic, latin: directLex.latin || lower, label: shortGloss, role: 'root' }],
      shortGloss,
      'lexicon',
      directLex.sourceIds.length > 0 ? directLex.sourceIds : ['enwikt_ota'],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 7. Standalone unrecognized capitalized proper noun (e.g. "Arda", "Azra")
  if (isCapitalizedWord(rawWord)) {
    const ar = latinToOttomanArabic(rawWord);
    return finalizeOttomanWord(
      rawWord,
      [{ arabic: ar, latin: rawWord, label: 'özel isim', role: 'root' }],
      'özel isim',
      'proper',
      [],
      [{ text: rawWord, role: 'root' }],
    );
  }

  // 8. Phonetic Ottoman orthographic fallback
  const fallbackAr = latinToOttomanArabic(rawWord);
  return finalizeOttomanWord(
    rawWord,
    [{ arabic: fallbackAr, latin: lower, label: lower, role: 'root' }],
    lower,
    'phonetic',
    [],
    [{ text: rawWord, role: 'root' }],
  );
}
